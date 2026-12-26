/**
 * ats.routes.js
 *
 * Route definitions for ATS Resume Optimizer & Clean PDF/DOCX Export.
 * Mounted at /api/ats.
 */

import { Router } from "express";
import upload from "../middleware/upload.js";
import {
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
} from "../middleware/auth.js";
import {
  sectionReview,
  scoreCheck,
  listScoreChecks,
  deleteScoreCheck,
  auditResume,
  optimizeResume,
  listTailoredResumes,
  getTailoredResume,
  updateTailoredResume,
  deleteTailoredResume,
  exportTailoredResume,
} from "../controllers/atsController.js";

const router = Router();

// Dedicated non-destructive Section-Wise Resume Advisor & Multi-Resume ATS Score Checker
router.post(
  "/:email/section-review",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  upload.single("resume"),
  sectionReview
);
router.post(
  "/:email/score-check",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  upload.single("resume"),
  scoreCheck
);
router.get(
  "/:email/score-checks",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  listScoreChecks
);
router.delete(
  "/:email/score-checks/:checkId",
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
  deleteScoreCheck
);

router.post("/:email/audit", authenticate, requireVerifiedEmail, requireOwnership, auditResume);
router.post("/:email/optimize", authenticate, requireVerifiedEmail, requireOwnership, optimizeResume);
router.get("/:email", authenticate, requireVerifiedEmail, requireOwnership, listTailoredResumes);
router.get("/:email/:id", authenticate, requireVerifiedEmail, requireOwnership, getTailoredResume);
router.patch("/:email/:id", authenticate, requireVerifiedEmail, requireOwnership, updateTailoredResume);
router.delete("/:email/:id", authenticate, requireVerifiedEmail, requireOwnership, deleteTailoredResume);
router.get("/:email/:id/export", authenticate, requireVerifiedEmail, requireOwnership, exportTailoredResume);

export default router;
