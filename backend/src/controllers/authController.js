/**
 * authController.js
 *
 * Manages HttpOnly Access + Refresh JWT Cookie sessions:
 *  - POST /api/auth/session : Exchanges a verified Firebase Bearer token for HttpOnly cookies
 *  - POST /api/auth/refresh : Rotates Refresh Token with family-based reuse detection
 *  - POST /api/auth/logout  : Revokes token family in MongoDB and clears HttpOnly cookies
 *  - GET  /api/auth/me      : Returns current authenticated session claims
 */

import crypto from "node:crypto";
import RefreshToken from "../models/RefreshToken.js";
import {
  ACCESS_TTL_SECONDS,
  REFRESH_TTL_MS,
  REFRESH_COOKIE_NAME,
  signAccessJwt,
  generateOpaqueRefreshToken,
  hashRefreshToken,
  parseCookies,
  setAuthCookies,
  clearAuthCookies,
  isAllowedOrigin,
} from "../services/auth/jwtCookies.js";

/**
 * POST /api/auth/session
 * Requires `authenticate` (Firebase Bearer token). Mints Access + Refresh HttpOnly cookies.
 */
export const createSession = async (req, res, next) => {
  try {
    const { uid, email, email_verified, role = "candidate" } = req.user;
    const rawRefresh = generateOpaqueRefreshToken();
    const tokenHash = hashRefreshToken(rawRefresh);
    const familyId = crypto.randomUUID();

    await RefreshToken.create({
      tokenHash,
      familyId,
      uid,
      email,
      role,
      emailVerified: Boolean(email_verified),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      userAgent: String(req.headers["user-agent"] || "").slice(0, 200),
    });

    const accessToken = signAccessJwt({ uid, email, email_verified, role });
    setAuthCookies(res, { accessToken, refreshToken: rawRefresh });

    return res.status(200).json({
      success: true,
      data: {
        uid,
        email,
        email_verified: Boolean(email_verified),
        role,
        expiresInSeconds: ACCESS_TTL_SECONDS,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/refresh
 * Validates & rotates the HttpOnly Refresh Token cookie.
 * If an already-revoked token is replayed, revokes the entire token family immediately.
 */
export const refreshSession = async (req, res, next) => {
  try {
    if (!isAllowedOrigin(req)) {
      return res.status(403).json({
        success: false,
        code: "CSRF_ORIGIN_BLOCKED",
        message: "Forbidden origin for cookie refresh.",
      });
    }

    const cookies = parseCookies(req);
    const rawRefresh = cookies[REFRESH_COOKIE_NAME];
    if (!rawRefresh) {
      return res.status(401).json({
        success: false,
        code: "REFRESH_TOKEN_MISSING",
        message: "Refresh session cookie is missing. Please sign in again.",
      });
    }

    const tokenHash = hashRefreshToken(rawRefresh);
    const existing = await RefreshToken.findOne({ tokenHash });

    if (!existing) {
      clearAuthCookies(res);
      return res.status(401).json({
        success: false,
        code: "REFRESH_TOKEN_INVALID",
        message: "Invalid refresh session. Please sign in again.",
      });
    }

    // Reuse detection: if a rotated/revoked refresh token is ever replayed,
    // revoke every token in the family to force immediate re-authentication.
    if (existing.revokedAt) {
      await RefreshToken.updateMany(
        { familyId: existing.familyId, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
      clearAuthCookies(res);
      return res.status(401).json({
        success: false,
        code: "REFRESH_TOKEN_REUSE_DETECTED",
        message: "Session security alert: token reuse detected. Please sign in again.",
      });
    }

    if (existing.expiresAt <= new Date()) {
      existing.revokedAt = new Date();
      await existing.save();
      clearAuthCookies(res);
      return res.status(401).json({
        success: false,
        code: "REFRESH_TOKEN_EXPIRED",
        message: "Session expired. Please sign in again.",
      });
    }

    // Rotate: revoke current token and issue a fresh token in the same family
    const nextRawRefresh = generateOpaqueRefreshToken();
    const nextHash = hashRefreshToken(nextRawRefresh);

    existing.revokedAt = new Date();
    existing.replacedByHash = nextHash;
    await existing.save();

    await RefreshToken.create({
      tokenHash: nextHash,
      familyId: existing.familyId,
      uid: existing.uid,
      email: existing.email,
      role: existing.role || "candidate",
      emailVerified: Boolean(existing.emailVerified),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      userAgent: String(req.headers["user-agent"] || "").slice(0, 200),
    });

    const accessToken = signAccessJwt({
      uid: existing.uid,
      email: existing.email,
      email_verified: existing.emailVerified,
      role: existing.role || "candidate",
    });

    setAuthCookies(res, { accessToken, refreshToken: nextRawRefresh });

    return res.status(200).json({
      success: true,
      data: {
        uid: existing.uid,
        email: existing.email,
        email_verified: Boolean(existing.emailVerified),
        role: existing.role || "candidate",
        expiresInSeconds: ACCESS_TTL_SECONDS,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/logout
 * Revokes the current token family in MongoDB and clears HttpOnly cookies.
 */
export const logoutSession = async (req, res, next) => {
  try {
    if (!isAllowedOrigin(req)) {
      return res.status(403).json({
        success: false,
        code: "CSRF_ORIGIN_BLOCKED",
        message: "Forbidden origin for logout.",
      });
    }

    const cookies = parseCookies(req);
    const rawRefresh = cookies[REFRESH_COOKIE_NAME];
    if (rawRefresh) {
      const tokenHash = hashRefreshToken(rawRefresh);
      const doc = await RefreshToken.findOne({ tokenHash }).select("familyId").lean();
      if (doc?.familyId) {
        await RefreshToken.updateMany(
          { familyId: doc.familyId, revokedAt: null },
          { $set: { revokedAt: new Date() } }
        );
      }
    }

    clearAuthCookies(res);
    return res.status(200).json({
      success: true,
      message: "Signed out and session cookies cleared.",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Protected by `authenticate`; returns current session identity and auth source.
 */
export const getSessionMe = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      uid: req.user.uid,
      email: req.user.email,
      email_verified: Boolean(req.user.email_verified),
      role: req.user.role || "candidate",
      authSource: req.user.authSource || "bearer",
    },
  });
};
