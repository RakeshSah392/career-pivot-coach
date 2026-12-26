/**
 * test-phasec-jwt-cookies.mjs
 *
 * Verification suite for Phase C (Access + Refresh JWT HttpOnly Cookies):
 *  - HS256 JWT signing, verification, tamper rejection, expiry enforcement
 *  - Cookie parsing & HttpOnly/SameSite cookie emission
 *  - Dual-mode `authenticate` middleware (HttpOnly cookie fallback + RBAC `requireRole`)
 *  - Refresh Token Rotation + Family-Based Reuse Detection + Logout Revocation (MongoDB)
 *
 * Usage: node backend/test-phasec-jwt-cookies.mjs
 */

import "dotenv/config";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import connectDB from "./src/config/db.js";
import RefreshToken from "./src/models/RefreshToken.js";
import { authenticate, requireRole } from "./src/middleware/auth.js";
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  signAccessJwt,
  verifyAccessJwt,
  parseCookies,
} from "./src/services/auth/jwtCookies.js";
import {
  createSession,
  refreshSession,
  logoutSession,
  getSessionMe,
} from "./src/controllers/authController.js";

let passed = 0;
let failed = 0;

const test = async (name, fn) => {
  try {
    await fn();
    passed++;
    console.log(`  ✅ [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  ❌ [FAIL] ${name}`);
    console.error(`     ${err.message}`);
  }
};

const createMockRes = () => {
  const cookies = {};
  const cleared = [];
  let statusCode = 200;
  let body = null;
  return {
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
    cookies,
    cleared,
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
    cookie(name, value, opts) {
      cookies[name] = { value, opts };
      return this;
    },
    clearCookie(name, opts) {
      cleared.push({ name, opts });
      delete cookies[name];
      return this;
    },
  };
};

console.log("\n================================================================");
console.log("  PHASE C VERIFICATION: ACCESS / REFRESH JWT HTTPONLY COOKIES   ");
console.log("================================================================\n");

await test("signAccessJwt & verifyAccessJwt validate claims, reject tampering & expiry", async () => {
  const token = signAccessJwt({
    uid: "uid_phase_c_1",
    email: "PhaseC.User@Example.com",
    email_verified: true,
    role: "candidate",
  });
  const decoded = verifyAccessJwt(token);
  assert(decoded, "Valid HS256 JWT must verify");
  assert.equal(decoded.uid, "uid_phase_c_1");
  assert.equal(decoded.email, "phasec.user@example.com");
  assert.equal(decoded.email_verified, true);
  assert.equal(decoded.role, "candidate");

  // Tamper payload
  const [h, p, s] = token.split(".");
  const tamperedPayload = Buffer.from(
    JSON.stringify({ ...decoded, role: "admin" })
  ).toString("base64url");
  assert.equal(verifyAccessJwt(`${h}.${tamperedPayload}.${s}`), null, "Tampered JWT must fail");

  // Expired JWT
  const expired = signAccessJwt(
    { uid: "uid_exp", email: "exp@example.com", email_verified: true },
    -10
  );
  assert.equal(verifyAccessJwt(expired), null, "Expired JWT must fail");
});

await test("authenticate accepts valid cpc_access_token HttpOnly cookie & rejects invalid cookie", async () => {
  const token = signAccessJwt({
    uid: "uid_cookie_user",
    email: "cookie.user@example.com",
    email_verified: true,
    role: "candidate",
  });

  const req = {
    headers: {
      cookie: `${ACCESS_COOKIE_NAME}=${encodeURIComponent(token)}`,
    },
  };
  const res = createMockRes();
  let nextCalled = false;
  await authenticate(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true, "authenticate must call next() for valid HttpOnly cookie");
  assert.equal(req.user.uid, "uid_cookie_user");
  assert.equal(req.user.email, "cookie.user@example.com");
  assert.equal(req.user.authSource, "cookie");

  // Invalid cookie must return 401
  const badReq = { headers: { cookie: `${ACCESS_COOKIE_NAME}=bad.jwt.sig` } };
  const badRes = createMockRes();
  await authenticate(badReq, badRes, () => {});
  assert.equal(badRes.statusCode, 401);
});

await test("requireRole RBAC middleware enforces allowed roles", async () => {
  const guard = requireRole("admin", "mentor");
  const reqCandidate = { user: { uid: "u1", role: "candidate" } };
  const resCandidate = createMockRes();
  guard(reqCandidate, resCandidate, () => {});
  assert.equal(resCandidate.statusCode, 403);
  assert.equal(resCandidate.body.code, "FORBIDDEN_ROLE");

  let adminPassed = false;
  guard({ user: { uid: "u2", role: "admin" } }, createMockRes(), () => {
    adminPassed = true;
  });
  assert.equal(adminPassed, true);
});

await test("Refresh token rotation, reuse detection & logout revocation work end-to-end", async () => {
  await connectDB();
  const testEmail = `phasec_${Date.now()}@pivotcoach.test`;
  const testUid = `uid_phasec_${Date.now()}`;

  try {
    // 1. Create session -> mints HttpOnly cookies & stores hashed RefreshToken
    const createReq = {
      user: { uid: testUid, email: testEmail, email_verified: true, role: "candidate" },
      headers: { "user-agent": "PhaseC-Test-Runner" },
    };
    const createRes = createMockRes();
    await createSession(createReq, createRes, (e) => {
      throw e;
    });

    assert.equal(createRes.statusCode, 200);
    const access1 = createRes.cookies[ACCESS_COOKIE_NAME];
    const refresh1 = createRes.cookies[REFRESH_COOKIE_NAME];
    assert(access1?.opts?.httpOnly === true, "Access cookie must be HttpOnly");
    assert(refresh1?.opts?.httpOnly === true, "Refresh cookie must be HttpOnly");
    assert.equal(refresh1?.opts?.sameSite, "strict");

    // 2. Rotate refresh token -> issues refresh2 and revokes refresh1
    const rotReq = {
      headers: { cookie: `${REFRESH_COOKIE_NAME}=${encodeURIComponent(refresh1.value)}` },
    };
    const rotRes = createMockRes();
    await refreshSession(rotReq, rotRes, (e) => {
      throw e;
    });

    assert.equal(rotRes.statusCode, 200);
    const refresh2 = rotRes.cookies[REFRESH_COOKIE_NAME];
    assert(refresh2?.value && refresh2.value !== refresh1.value, "Refresh token must rotate");

    // 3. Replay old refresh1 -> Reuse Detection must fire & revoke entire family (including refresh2!)
    const replayReq = {
      headers: { cookie: `${REFRESH_COOKIE_NAME}=${encodeURIComponent(refresh1.value)}` },
    };
    const replayRes = createMockRes();
    await refreshSession(replayReq, replayRes, (e) => {
      throw e;
    });
    assert.equal(replayRes.statusCode, 401);
    assert.equal(replayRes.body.code, "REFRESH_TOKEN_REUSE_DETECTED");

    // Confirm refresh2 was also invalidated by family revocation
    const blockedReq = {
      headers: { cookie: `${REFRESH_COOKIE_NAME}=${encodeURIComponent(refresh2.value)}` },
    };
    const blockedRes = createMockRes();
    await refreshSession(blockedReq, blockedRes, (e) => {
      throw e;
    });
    assert.equal(blockedRes.statusCode, 401);

    // 4. Logout clears cookies cleanly
    const logoutRes = createMockRes();
    await logoutSession(
      { headers: { cookie: `${REFRESH_COOKIE_NAME}=${encodeURIComponent(refresh2.value)}` } },
      logoutRes,
      (e) => {
        throw e;
      }
    );
    assert.equal(logoutRes.statusCode, 200);
    assert(logoutRes.cleared.some((c) => c.name === ACCESS_COOKIE_NAME));
    assert(logoutRes.cleared.some((c) => c.name === REFRESH_COOKIE_NAME));

    // 5. getSessionMe returns safe session info
    const meRes = createMockRes();
    getSessionMe(
      { user: { uid: testUid, email: testEmail, email_verified: true, role: "candidate", authSource: "cookie" } },
      meRes
    );
    assert.equal(meRes.statusCode, 200);
    assert.equal(meRes.body.data.authSource, "cookie");
    assert.deepEqual(Object.keys(parseCookies({ headers: { cookie: "a=1; b=2" } })), ["a", "b"]);
  } finally {
    await RefreshToken.deleteMany({ email: testEmail });
    await mongoose.disconnect().catch(() => {});
  }
});

console.log("\n================================================================");
console.log(`  PHASE C RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log("================================================================\n");

if (failed > 0) process.exit(1);
