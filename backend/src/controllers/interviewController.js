/**
 * interviewController.js
 *
 * HTTP controller layer for Mock Interview Sessions and Evaluation.
 */

import {
  createSessionSchema,
  submitAnswerSchema,
  submitFollowUpSchema,
  outreachSchema,
} from "../utils/interviewValidation.js";
import * as interviewService from "../services/interviewService.js";
import { transcribeAudioWithGroq } from "../services/ai/speechService.js";
import { executeCodeSchema, executeCodeRemote } from "../services/codeRunner.js";

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export const createSession = asyncHandler(async (req, res) => {
  const { email } = req.params;

  if (!email) {
    res.status(400);
    throw new Error("Candidate email parameter is required.");
  }

  const parsed = createSessionSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(
      parsed.error.issues.map((i) => i.message).join(" | ")
    );
  }

  const session = await interviewService.createSession(email, parsed.data);

  res.status(201).json({
    success: true,
    message: "Mock interview session created with tailored questions.",
    data: session,
  });
});

export const getSessions = asyncHandler(async (req, res) => {
  const { email } = req.params;
  const includeAbandoned = req.query.includeAbandoned === "true";

  if (!email) {
    res.status(400);
    throw new Error("Candidate email parameter is required.");
  }

  const sessions = await interviewService.getSessionsForCandidate(email, {
    includeAbandoned,
  });

  res.status(200).json({
    success: true,
    count: sessions.length,
    data: sessions,
  });
});

export const getSession = asyncHandler(async (req, res) => {
  const { email, sessionId } = req.params;

  if (!email || !sessionId) {
    res.status(400);
    throw new Error("Both email and sessionId parameters are required.");
  }

  const session = await interviewService.getSessionById(email, sessionId);

  res.status(200).json({
    success: true,
    data: session,
  });
});

export const submitAnswer = asyncHandler(async (req, res) => {
  const { email, sessionId } = req.params;

  if (!email || !sessionId) {
    res.status(400);
    throw new Error("Both email and sessionId parameters are required.");
  }

  const parsed = submitAnswerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(
      parsed.error.issues.map((i) => i.message).join(" | ")
    );
  }

  const result = await interviewService.submitQuestionAnswer(
    email,
    sessionId,
    parsed.data
  );

  res.status(200).json({
    success: true,
    message: "Answer evaluated and recorded successfully.",
    data: result,
  });
});

export const requestHint = asyncHandler(async (req, res) => {
  const { email, sessionId } = req.params;
  const questionId = req.body?.questionId;
  if (!questionId) {
    res.status(400);
    throw new Error("questionId is required.");
  }
  const data = await interviewService.requestQuestionHint(email, sessionId, questionId);
  res.status(200).json({ success: true, data });
});

export const rephraseQuestion = asyncHandler(async (req, res) => {
  const { email, sessionId } = req.params;
  const questionId = req.body?.questionId;
  if (!questionId) {
    res.status(400);
    throw new Error("questionId is required.");
  }
  const data = await interviewService.rephraseSessionQuestion(email, sessionId, questionId);
  res.status(200).json({ success: true, data });
});

export const finalizeSession = asyncHandler(async (req, res) => {
  const { email, sessionId } = req.params;

  if (!email || !sessionId) {
    res.status(400);
    throw new Error("Both email and sessionId parameters are required.");
  }

  const finalizedSession = await interviewService.finalizeSession(
    email,
    sessionId
  );

  res.status(200).json({
    success: true,
    message: "Interview session finalized with overall readiness assessment.",
    data: finalizedSession,
  });
});

export const archiveSession = asyncHandler(async (req, res) => {
  const { email, sessionId } = req.params;
  const session = await interviewService.archiveSessionById(email, sessionId);
  res.status(200).json({
    success: true,
    message: "Interview session archived successfully.",
    data: session,
  });
});

export const deleteSession = asyncHandler(async (req, res) => {
  const { email, sessionId } = req.params;
  await interviewService.deleteSessionById(email, sessionId);
  res.status(200).json({
    success: true,
    message: "Interview session deleted permanently.",
  });
});

export const submitFollowUp = asyncHandler(async (req, res) => {
  const { email, sessionId } = req.params;
  const parsed = submitFollowUpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const result = await interviewService.submitFollowUpAnswer(email, sessionId, parsed.data);
  res.status(200).json({
    success: true,
    message: "Follow-up response evaluated successfully.",
    data: result,
  });
});

export const getTips = asyncHandler(async (req, res) => {
  const { email } = req.params;
  const tips = await interviewService.getTipsForCandidate(email, {
    role: req.query.role,
    domain: req.query.domain,
  });
  res.status(200).json({
    success: true,
    data: tips,
  });
});

export const generateOutreach = asyncHandler(async (req, res) => {
  const { email } = req.params;
  const parsed = outreachSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const result = await interviewService.generateOutreachForCandidate(email, parsed.data);
  res.status(200).json({
    success: true,
    message: "Outreach drafts generated successfully.",
    data: result,
  });
});

export const transcribeAudio = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) {
    res.status(400);
    throw new Error("Audio file is required under field 'audio'.");
  }
  const result = await transcribeAudioWithGroq({
    buffer: req.file.buffer,
    mimeType: req.file.mimetype,
    fileName: req.file.originalname,
    promptHint: req.body?.promptHint || "",
  });
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const executeCode = asyncHandler(async (req, res) => {
  const parsed = executeCodeSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const result = await executeCodeRemote(parsed.data);
  res.status(200).json({
    success: true,
    data: result,
  });
});

