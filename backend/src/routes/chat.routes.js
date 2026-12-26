/**
 * chat.routes.js
 *
 * Mounted at /api/chat.
 * Exposes the UID-scoped Site-Aware RAG Assistant behind strict auth barriers.
 */

import { Router } from "express";
import {
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
} from "../middleware/auth.js";
import { askAssistant, streamAssistant } from "../controllers/chatController.js";

const router = Router();

router.post(
  "/:email/ask",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  askAssistant
);

router.post(
  "/:email/stream",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  streamAssistant
);

export default router;
