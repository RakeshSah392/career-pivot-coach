import { z } from "zod";

export const auditResumeSchema = z.object({
  targetRole: z
    .string({ error: "Target job title is required." })
    .trim()
    .min(2, "Target job title must be at least 2 characters.")
    .max(150),

  company: z.string().trim().max(120).optional().default(""),

  jobDescription: z
    .string({ error: "Job description is required." })
    .trim()
    .min(30, "Job description must be at least 30 characters.")
    .max(25000),

  consentToAiProcessing: z.boolean().optional().default(false),
});

export const optimizeResumeSchema = z.object({
  targetRole: z
    .string({ error: "Target job title is required." })
    .trim()
    .min(2, "Target job title must be at least 2 characters.")
    .max(150),

  company: z.string().trim().max(120).optional().default(""),

  jobDescription: z
    .string({ error: "Job description is required." })
    .trim()
    .min(30, "Job description must be at least 30 characters.")
    .max(25000),

  approvedKeywords: z
    .array(z.string().trim().min(1).max(60))
    .max(40, "Select at most 40 approved keywords.")
    .optional()
    .default([]),

  autoRefine: z.boolean().optional().default(false),

  pruneIrrelevantSkills: z.boolean().optional().default(false),

  consentToAiProcessing: z.boolean().optional().default(false),
});

export const updateTailoredResumeSchema = z.object({
  tailoredText: z
    .string({ error: "tailoredText is required." })
    .trim()
    .min(20, "Tailored resume text must be at least 20 characters.")
    .max(40000),
});

export const sectionReviewSchema = z.object({
  targetRole: z
    .string({ error: "Preferred target role is required." })
    .trim()
    .min(2, "Target role must be at least 2 characters.")
    .max(150),

  company: z.string().trim().max(120).optional().default(""),

  jobDescription: z
    .string({ error: "Job description is required." })
    .trim()
    .min(30, "Job description must be at least 30 characters.")
    .max(25000),

  resumeText: z.string().trim().max(40000).optional(),
  filename: z.string().trim().max(180).optional(),
  consentToAiProcessing: z.union([z.boolean(), z.string()]).optional().transform((v) => v === true || v === "true"),
});

export const scoreCheckSchema = z.object({
  targetRole: z.string().trim().max(150).optional().default(""),
  jobDescription: z.string().trim().max(25000).optional().default(""),
  resumeText: z.string().trim().max(40000).optional(),
  filename: z.string().trim().max(180).optional(),
});
