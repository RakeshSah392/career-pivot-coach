/**
 * chatController.js
 *
 * Thin HTTP controller for the UID-scoped Site-Aware RAG Assistant.
 */

import { z } from "zod";
import { answerSiteQuestion, streamSiteQuestion } from "../services/ai/chatService.js";

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const historyItemSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1500),
});

export const askChatSchema = z.object({
  message: z
    .string({ error: "message is required." })
    .trim()
    .min(2, "message must be at least 2 characters.")
    .max(1500, "message cannot exceed 1,500 characters."),
  history: z
    .array(historyItemSchema)
    .max(8, "history cannot exceed 8 turns.")
    .optional()
    .default([]),
  consentToAiProcessing: z.boolean().optional().default(false),
  currentRoute: z.string().trim().max(60).optional().default(""),
});

export const askAssistant = asyncHandler(async (req, res) => {
  const { email } = req.params;
  const parsed = askChatSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.issues.map((i) => i.message).join(" | "));
  }

  const data = await answerSiteQuestion({
    email,
    message: parsed.data.message,
    history: parsed.data.history,
    consentToAiProcessing: parsed.data.consentToAiProcessing,
    currentRoute: parsed.data.currentRoute,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const streamAssistant = async (req, res, next) => {
  const { email } = req.params;
  const parsed = askChatSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400);
    return next(new Error(parsed.error.issues.map((i) => i.message).join(" | ")));
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const abortController = new AbortController();
  const handleClose = () => abortController.abort();
  req.on("close", handleClose);

  const writeEvent = (event, payload) => {
    if (res.writableEnded || abortController.signal.aborted) return;
    res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    await streamSiteQuestion({
      email,
      message: parsed.data.message,
      history: parsed.data.history,
      consentToAiProcessing: parsed.data.consentToAiProcessing,
      currentRoute: parsed.data.currentRoute,
      signal: abortController.signal,
      onEvent: writeEvent,
    });
  } catch (err) {
    writeEvent("error", { message: err.message || "Streaming failed." });
  } finally {
    req.off("close", handleClose);
    if (!res.writableEnded) {
      res.end();
    }
  }
};
