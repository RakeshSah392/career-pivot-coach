/**
 * atsController.js
 *
 * Thin HTTP controller layer for the ATS Resume Optimizer & PDF/DOCX Exporter.
 */

import {
  auditResumeSchema,
  optimizeResumeSchema,
  updateTailoredResumeSchema,
  sectionReviewSchema,
  scoreCheckSchema,
} from "../utils/resumeValidation.js";
import * as optimizerService from "../services/resumeOptimizerService.js";
import { extractTextFromBuffer } from "../services/resumeParser.js";

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export const sectionReview = asyncHandler(async (req, res) => {
  const { email } = req.params;
  let resumeText = req.body?.resumeText;
  let filename = req.body?.filename;

  if (req.file) {
    const extracted = await extractTextFromBuffer(req.file.buffer, req.file.mimetype);
    resumeText = extracted.text;
    filename = req.file.originalname;
  }

  const parsed = sectionReviewSchema.safeParse({
    ...(req.body || {}),
    resumeText,
    filename,
  });
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }

  const result = await optimizerService.runSectionWiseReview(email, parsed.data);
  res.status(200).json({
    success: true,
    message: "Section-wise resume review completed without altering your original resume.",
    data: result,
  });
});

export const scoreCheck = asyncHandler(async (req, res) => {
  const { email } = req.params;
  let resumeText = req.body?.resumeText;
  let filename = req.body?.filename;
  let layoutAudit = null;

  if (req.file) {
    const extracted = await extractTextFromBuffer(req.file.buffer, req.file.mimetype);
    resumeText = extracted.text;
    filename = req.file.originalname;
    layoutAudit = extracted.layoutAudit || null;
  }

  const parsed = scoreCheckSchema.safeParse({
    ...(req.body || {}),
    resumeText,
    filename,
  });
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }

  const result = await optimizerService.runAtsScoreCheck(email, {
    ...parsed.data,
    layoutAudit,
  });
  res.status(201).json({
    success: true,
    message: "Deterministic ATS score calculated and saved for comparison.",
    data: result,
  });
});

export const listScoreChecks = asyncHandler(async (req, res) => {
  const records = await optimizerService.getAtsScoreChecks(req.params.email);
  res.status(200).json({
    success: true,
    count: records.length,
    data: records,
  });
});

export const deleteScoreCheck = asyncHandler(async (req, res) => {
  await optimizerService.deleteAtsScoreCheck(req.params.email, req.params.checkId);
  res.status(200).json({
    success: true,
    message: "ATS score check removed.",
  });
});

export const auditResume = asyncHandler(async (req, res) => {
  const { email } = req.params;
  const parsed = auditResumeSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const result = await optimizerService.runAtsAudit(email, parsed.data);
  res.status(200).json({
    success: true,
    message: "Resume audit completed. Select the missing keywords you genuinely have experience with.",
    data: result,
  });
});

export const optimizeResume = asyncHandler(async (req, res) => {
  const { email } = req.params;
  const parsed = optimizeResumeSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const result = await optimizerService.createTailoredResume(email, parsed.data);
  res.status(201).json({
    success: true,
    message: "ATS resume optimization completed successfully.",
    data: result,
  });
});

export const listTailoredResumes = asyncHandler(async (req, res) => {
  const records = await optimizerService.getTailoredResumes(req.params.email);
  res.status(200).json({
    success: true,
    count: records.length,
    data: records,
  });
});

export const getTailoredResume = asyncHandler(async (req, res) => {
  const doc = await optimizerService.getTailoredResumeById(
    req.params.email,
    req.params.id
  );
  res.status(200).json({ success: true, data: doc });
});

export const updateTailoredResume = asyncHandler(async (req, res) => {
  const parsed = updateTailoredResumeSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const updated = await optimizerService.updateTailoredResumeText(
    req.params.email,
    req.params.id,
    parsed.data.tailoredText
  );
  res.status(200).json({
    success: true,
    message: "Tailored resume updated and re-scored.",
    data: updated,
  });
});

export const deleteTailoredResume = asyncHandler(async (req, res) => {
  await optimizerService.deleteTailoredResume(req.params.email, req.params.id);
  res.status(200).json({
    success: true,
    message: "Tailored resume deleted permanently.",
  });
});

export const exportTailoredResume = asyncHandler(async (req, res) => {
  const format = (req.query.format || "pdf").toString().toLowerCase();
  const { buffer, mimeType, filename } =
    await optimizerService.exportTailoredResumeFile(
      req.params.email,
      req.params.id,
      format
    );

  res.setHeader("Content-Type", mimeType);
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Content-Length", buffer.length);
  res.status(200).send(buffer);
});
