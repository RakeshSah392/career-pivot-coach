/**
 * practice.routes.js
 *
 * Mounted at /api/practice.
 * Powers the 250-question bank progress, spaced-repetition queue,
 * optional AI code review, and 4 brain-break mini-game high scores.
 */

import { Router } from "express";
import {
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
} from "../middleware/auth.js";
import {
  getProgress,
  updateProgress,
  getGames,
  saveGameScore,
  generateGameRound,
  codeReview,
} from "../controllers/practiceController.js";

const router = Router();

router.get("/:email/progress", authenticate, requireVerifiedEmail, requireOwnership, getProgress);
router.patch("/:email/progress/:questionId", authenticate, requireVerifiedEmail, requireOwnership, updateProgress);
router.post("/:email/code-review", authenticate, requireVerifiedEmail, requireOwnership, codeReview);
router.get("/:email/games", authenticate, requireVerifiedEmail, requireOwnership, getGames);
router.post("/:email/games/:gameId/score", authenticate, requireVerifiedEmail, requireOwnership, saveGameScore);
router.post("/:email/games/:gameId/round", authenticate, requireVerifiedEmail, requireOwnership, generateGameRound);

export default router;
