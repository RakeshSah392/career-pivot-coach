/**
 * jwtCookies.js
 *
 * Production-grade HS256 Access JWT + HttpOnly Cookie helpers (zero external JWT dependencies).
 *
 * Security properties:
 * - Access JWT: 15-minute TTL, HttpOnly, SameSite=Lax, Secure in production.
 * - Refresh Token: 256-bit CSPRNG opaque token, 14-day TTL, HttpOnly, SameSite=Strict,
 *   scoped to `/api/auth`, stored SHA-256 hashed in MongoDB with rotation & reuse detection.
 * - Constant-time HMAC-SHA256 verification (`crypto.timingSafeEqual`).
 */

import crypto from "node:crypto";

export const ACCESS_COOKIE_NAME = "cpc_access_token";
export const REFRESH_COOKIE_NAME = "cpc_refresh_token";

export const ACCESS_TTL_SECONDS = 15 * 60; // 15 minutes
export const REFRESH_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

// Process-level ephemeral fallback secret (only used if no env secret is supplied)
const EPHEMERAL_FALLBACK = crypto.randomBytes(32).toString("hex");

const getAccessSecret = () => {
  const configured = (process.env.JWT_ACCESS_SECRET || "").trim();
  if (configured) return configured;

  const seed =
    process.env.FIREBASE_PRIVATE_KEY ||
    process.env.MONGO_URI ||
    EPHEMERAL_FALLBACK;
  return crypto
    .createHmac("sha256", "cpc-jwt-access-key-v1")
    .update(seed)
    .digest("hex");
};

const base64UrlEncode = (input) =>
  Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

const base64UrlDecode = (str) => {
  const padLen = (4 - (str.length % 4)) % 4;
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
  return Buffer.from(padded, "base64").toString("utf8");
};

/**
 * Signs an HS256 JWT access token with `ttlSeconds` lifetime.
 */
export const signAccessJwt = (
  { uid, email, email_verified = false, role = "candidate" },
  ttlSeconds = ACCESS_TTL_SECONDS
) => {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: uid,
      uid,
      email: String(email || "").toLowerCase().trim(),
      email_verified: Boolean(email_verified),
      role,
      iat: now,
      exp: now + ttlSeconds,
    })
  );
  const signingInput = `${header}.${payload}`;
  const sig = base64UrlEncode(
    crypto.createHmac("sha256", getAccessSecret()).update(signingInput).digest()
  );
  return `${signingInput}.${sig}`;
};

/**
 * Verifies an HS256 JWT access token and returns decoded claims or `null`.
 */
export const verifyAccessJwt = (token) => {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  const signingInput = `${headerB64}.${payloadB64}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", getAccessSecret()).update(signingInput).digest()
  );

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const header = JSON.parse(base64UrlDecode(headerB64));
    if (header.alg !== "HS256") return null;
    const payload = JSON.parse(base64UrlDecode(payloadB64));
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || now >= payload.exp) return null;
    if (!payload.uid || !payload.email) return null;
    return payload;
  } catch {
    return null;
  }
};

export const generateOpaqueRefreshToken = () =>
  crypto.randomBytes(32).toString("base64url");

export const hashRefreshToken = (rawToken) =>
  crypto.createHash("sha256").update(String(rawToken || "")).digest("hex");

/**
 * Parses `Cookie` header into a plain key-value object.
 */
export const parseCookies = (req) => {
  const header = req?.headers?.cookie;
  if (!header || typeof header !== "string") return {};
  const cookies = {};
  for (const part of header.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
};

const isProd = () => process.env.NODE_ENV === "production";

export const setAuthCookies = (res, { accessToken, refreshToken }) => {
  const secure = isProd();
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/api",
    maxAge: ACCESS_TTL_SECONDS * 1000,
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/api/auth",
    maxAge: REFRESH_TTL_MS,
  });
};

export const clearAuthCookies = (res) => {
  const secure = isProd();
  res.clearCookie(ACCESS_COOKIE_NAME, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/api",
  });
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/api/auth",
  });
};

/**
 * Lightweight CSRF Origin/Referer verification for cookie-mutating endpoints.
 * Allows requests with no Origin (same-origin curl/tests) and validates browser Origins.
 */
export const isAllowedOrigin = (req) => {
  const origin = req.headers.origin;
  if (!origin) return true;
  const allowed = (
    process.env.CLIENT_ORIGIN ||
    process.env.FRONTEND_URL ||
    "http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174"
  )
    .split(",")
    .map((o) => o.trim());

  if (allowed.includes(origin) || allowed.includes("*")) return true;
  if (
    !isProd() &&
    /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|[a-z0-9-]+\.local)(:\d+)?$/i.test(
      origin
    )
  ) {
    return true;
  }
  return false;
};

export default {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  ACCESS_TTL_SECONDS,
  REFRESH_TTL_MS,
  signAccessJwt,
  verifyAccessJwt,
  generateOpaqueRefreshToken,
  hashRefreshToken,
  parseCookies,
  setAuthCookies,
  clearAuthCookies,
  isAllowedOrigin,
};
