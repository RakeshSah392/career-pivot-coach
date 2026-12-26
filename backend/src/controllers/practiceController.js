/**
 * practiceController.js
 *
 * Thin HTTP layer for Question Bank progress, Spaced Repetition,
 * optional AI Code Review, and Brain-Break Mini-Game stats.
 */

import { z } from "zod";
import * as practiceService from "../services/practiceService.js";

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const progressUpdateSchema = z.object({
  sectionId: z.string().trim().max(60).optional(),
  status: z.enum(["unseen", "solved", "revisit"]).optional(),
  bookmarked: z.boolean().optional(),
  notes: z.string().trim().max(2000).optional(),
});

const gameScoreSchema = z.object({
  score: z.number().int().min(0).max(100000),
  streak: z.number().int().min(0).max(1000).optional().default(0),
});

const codeReviewInputSchema = z.object({
  questionTitle: z.string().trim().min(2).max(200),
  language: z.string().trim().max(30).optional().default("javascript"),
  code: z.string().trim().min(5).max(12000),
  consentToAiProcessing: z.boolean().optional().default(false),
});

const gameRoundSchema = z.object({
  count: z.number().int().min(3).max(10).optional(),
  topic: z.string().trim().max(80).optional().default(""),
  consentToAiProcessing: z.boolean().optional().default(true),
});

const GAME_IDS = practiceService.GAME_IDS;

export const getProgress = asyncHandler(async (req, res) => {
  const data = await practiceService.getPracticeProgress(req.params.email);
  res.status(200).json({ success: true, data });
});

export const updateProgress = asyncHandler(async (req, res) => {
  const parsed = progressUpdateSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const data = await practiceService.upsertQuestionProgress(
    req.params.email,
    req.params.questionId,
    parsed.data
  );
  res.status(200).json({ success: true, data });
});

export const getGames = asyncHandler(async (req, res) => {
  const data = await practiceService.getGameStats(req.params.email);
  res.status(200).json({ success: true, data });
});

export const saveGameScore = asyncHandler(async (req, res) => {
  const { gameId } = req.params;
  if (!GAME_IDS.includes(gameId)) {
    res.status(400);
    throw new Error(`Invalid gameId. Expected one of: ${GAME_IDS.join(", ")}`);
  }
  const parsed = gameScoreSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const data = await practiceService.recordGameScore(
    req.params.email,
    gameId,
    parsed.data
  );
  res.status(200).json({ success: true, data });
});

export const generateGameRound = asyncHandler(async (req, res) => {
  const { gameId } = req.params;
  if (!GAME_IDS.includes(gameId)) {
    res.status(400);
    throw new Error(`Invalid gameId. Expected one of: ${GAME_IDS.join(", ")}`);
  }
  const parsed = gameRoundSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const data = await practiceService.generateFreshGameRound({
    gameId,
    count: parsed.data.count,
    topic: parsed.data.topic,
    consentToAiProcessing: parsed.data.consentToAiProcessing,
  });
  res.status(200).json({ success: true, data });
});

export const codeReview = asyncHandler(async (req, res) => {
  const parsed = codeReviewInputSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }
  const data = await practiceService.reviewSubmittedCode(parsed.data);
  res.status(200).json({ success: true, data });
});
