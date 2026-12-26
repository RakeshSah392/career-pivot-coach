/**
 * tracker.routes.js
 *
 * Mounted at /api/tracker.
 * Powers the Job Application Tracker & Before/After Proof Analytics dashboard.
 */

import { Router } from "express";
import {
  authenticate,
  requireVerifiedEmail,
  requireOwnership,
} from "../middleware/auth.js";
import {
  createApp,
  listApps,
  updateApp,
  deleteApp,
  getAnalytics,
} from "../controllers/trackerController.js";

const router = Router();

router.get("/:email/analytics", authenticate, requireVerifiedEmail, requireOwnership, getAnalytics);
router.post("/:email/applications", authenticate, requireVerifiedEmail, requireOwnership, createApp);
router.get("/:email/applications", authenticate, requireVerifiedEmail, requireOwnership, listApps);
router.patch("/:email/applications/:id", authenticate, requireVerifiedEmail, requireOwnership, updateApp);
router.delete("/:email/applications/:id", authenticate, requireVerifiedEmail, requireOwnership, deleteApp);

export default router;
