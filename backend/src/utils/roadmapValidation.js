import { z } from "zod";
import mongoose from "mongoose";

const objectIdValidator = (val) => mongoose.Types.ObjectId.isValid(val);

const optionalUrl = z
  .string()
  .trim()
  .max(500, "Proof URL cannot exceed 500 characters.")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Proof link must be a valid http(s) URL." }
  )
  .optional();

export const generateRoadmapSchema = z.object({
  mode: z.enum(["analysis", "custom"]).optional(),
  analysisId: z
    .string()
    .trim()
    .refine(objectIdValidator, {
      message: "analysisId must be a valid 24-character hexadecimal ObjectId.",
    })
    .optional(),
  targetRole: z.string().trim().max(120).optional(),
  techTrack: z.string().trim().max(60).optional(),
  experienceLevel: z
    .enum(["fresher", "intermediate", "mid", "senior"])
    .optional(),
  jobDescription: z.string().trim().max(10000).optional(),
  customSkills: z.array(z.string().trim().min(1).max(60)).max(15).optional(),
  targetWeeks: z
    .number()
    .int()
    .min(1, "targetWeeks must be at least 1.")
    .max(16, "targetWeeks cannot exceed 16.")
    .optional(),
  hoursPerWeek: z
    .number()
    .int()
    .min(2, "hoursPerWeek must be at least 2.")
    .max(40, "hoursPerWeek cannot exceed 40.")
    .optional()
    .default(8),
});

export const updateMilestoneStatusSchema = z
  .object({
    status: z
      .enum(["pending", "in_progress", "completed"], {
        error: "Status must be 'pending', 'in_progress', or 'completed'.",
      })
      .optional(),
    completed: z.boolean().optional(),
    proofLink: optionalUrl,
    proofNotes: z.string().trim().max(2000).optional(),
  })
  .refine(
    (data) =>
      data.status !== undefined ||
      data.completed !== undefined ||
      data.proofLink !== undefined ||
      data.proofNotes !== undefined,
    {
      message: "Provide 'status', 'completed', 'proofLink', or 'proofNotes'.",
    }
  );

export const updateProjectProofSchema = z.object({
  proofLink: optionalUrl,
  proofNotes: z.string().trim().max(2000).optional(),
});
