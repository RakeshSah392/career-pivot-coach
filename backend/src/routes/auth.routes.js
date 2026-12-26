/**
 * auth.routes.js
 *
 * Dual-token HttpOnly Cookie Session endpoints under `/api/auth`.
 */

import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  createSession,
  refreshSession,
  logoutSession,
  getSessionMe,
} from "../controllers/authController.js";

const router = Router();

router.post("/session", authenticate, createSession);
router.post("/refresh", refreshSession);
router.post("/logout", logoutSession);
router.get("/me", authenticate, getSessionMe);

export default router;
