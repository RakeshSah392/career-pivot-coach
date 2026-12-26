import { z } from "zod";
import mongoose from "mongoose";

const objectIdValidator = (val) => mongoose.Types.ObjectId.isValid(val);

export const ROUND_TYPES = [
  "technical",
  "system_design",
  "behavioral",
  "debugging",
  "qa_strategy",
  "mixed",
];

export const SENIORITY_LEVELS = ["junior", "mid", "senior", "staff"];

export const createSessionSchema = z.object({
  interviewType: z
    .enum(ROUND_TYPES, {
      error:
        "interviewType must be 'technical', 'system_design', 'behavioral', 'debugging', 'qa_strategy', or 'mixed'.",
    })
    .optional()
    .default("technical"),

  questionCount: z
    .number()
    .int("questionCount must be an integer.")
    .min(1, "questionCount must be at least 1.")
    .max(30, "questionCount cannot exceed 30 questions per session.")
    .optional()
    .default(10),

  targetRole: z
    .string()
    .trim()
    .max(150, "targetRole cannot exceed 150 characters.")
    .optional(),

  techStacks: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Stack entry cannot be empty.")
        .max(60, "Each tech stack name cannot exceed 60 characters.")
    )
    .max(12, "You can select up to 12 tech stacks per session.")
    .optional()
    .default([]),

  seniority: z
    .enum(SENIORITY_LEVELS, {
      error: "seniority must be 'junior', 'mid', 'senior', or 'staff'.",
    })
    .optional()
    .default("mid"),

  consentToAiProcessing: z.boolean().optional().default(false),
});

export const submitAnswerSchema = z.object({
  questionId: z
    .string({ error: "questionId is required." })
    .trim()
    .refine(objectIdValidator, {
      message: "questionId must be a valid 24-character hexadecimal ObjectId.",
    }),

  answerText: z
    .string({ error: "answerText is required." })
    .trim()
    .min(1, "answerText cannot be empty.")
    .max(10000, "answerText cannot exceed 10,000 characters."),
});

export const submitFollowUpSchema = z.object({
  questionId: z
    .string({ error: "questionId is required." })
    .trim()
    .refine(objectIdValidator, {
      message: "questionId must be a valid 24-character hexadecimal ObjectId.",
    }),

  answerText: z
    .string({ error: "answerText is required." })
    .trim()
    .min(1, "Follow-up answer cannot be empty.")
    .max(6000, "Follow-up answer cannot exceed 6,000 characters."),
});

export const outreachSchema = z.object({
  targetRole: z
    .string({ error: "targetRole is required." })
    .trim()
    .min(2, "targetRole must be at least 2 characters.")
    .max(150),
  company: z.string().trim().max(120).optional().default(""),
  recruiterName: z.string().trim().max(100).optional().default(""),
  jobDescription: z
    .string({ error: "jobDescription is required." })
    .trim()
    .min(20, "jobDescription must be at least 20 characters.")
    .max(20000),
  tone: z
    .enum(["concise", "warm", "direct"])
    .optional()
    .default("concise"),
  consentToAiProcessing: z.boolean().optional().default(false),
});
