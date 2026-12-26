/**
 * trackerController.js
 *
 * Thin HTTP layer for Job Application Tracker & Before/After Proof Analytics.
 */

import { z } from "zod";
import * as trackerService from "../services/trackerService.js";
import { APPLICATION_STAGES } from "../models/JobApplication.js";

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const optionalHttpUrl = z
  .string()
  .trim()
  .max(600)
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "jobUrl must be a valid http(s) URL." }
  )
  .optional()
  .default("");

const createApplicationSchema = z.object({
  company: z.string({ error: "Company is required." }).trim().min(1).max(120),
  role: z.string({ error: "Role is required." }).trim().min(1).max(150),
  stage: z.enum(APPLICATION_STAGES).optional().default("saved"),
  jobUrl: optionalHttpUrl,
  salaryRange: z.string().trim().max(80).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  jobDescription: z.string().max(20000).optional().default(""),
  tailoredResumeId: z.string().trim().nullable().optional(),
  notes: z.string().trim().max(3000).optional().default(""),
});

const updateApplicationSchema = createApplicationSchema.partial();

export const createApp = asyncHandler(async (req, res) => {
  const parsed = createApplicationSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const data = await trackerService.createApplication(req.params.email, parsed.data);
  res.status(201).json({ success: true, message: "Application saved.", data });
});

export const listApps = asyncHandler(async (req, res) => {
  const data = await trackerService.listApplications(req.params.email);
  res.status(200).json({ success: true, count: data.length, data });
});

export const updateApp = asyncHandler(async (req, res) => {
  const parsed = updateApplicationSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const data = await trackerService.updateApplication(
    req.params.email,
    req.params.id,
    parsed.data
  );
  res.status(200).json({ success: true, message: "Application updated.", data });
});

export const deleteApp = asyncHandler(async (req, res) => {
  await trackerService.deleteApplication(req.params.email, req.params.id);
  res.status(200).json({ success: true, message: "Application deleted." });
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const data = await trackerService.getProofAnalytics(req.params.email);
  res.status(200).json({ success: true, data });
});
