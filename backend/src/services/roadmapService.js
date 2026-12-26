/**
 * roadmapService.js
 *
 * Domain service coordinating Roadmap generation, progress tracking,
 * and MongoDB persistence.
 */

import mongoose from "mongoose";
import LearningRoadmap from "../models/LearningRoadmap.js";
import SkillGapAnalysis from "../models/SkillGapAnalysis.js";
import { getProfileByEmail } from "./candidateService.js";
import {
  generateRoadmapFromAnalysis,
  generateCustomRoadmap,
} from "./ai/curriculumEngine.js";

/**
 * Generates and persists a personalized learning roadmap.
 * Supports BOTH:
 *  - `custom` mode: direct targetRole / techTrack / experienceLevel / optional JD (no prior analysis required!)
 *  - `analysis` mode: strictly driven by a saved SkillGapAnalysis record
 */
export const createRoadmap = async (email, input = {}) => {
  const candidate = await getProfileByEmail(email);

  const wantsCustom =
    input.mode === "custom" ||
    (!input.analysisId && Boolean(input.techTrack || input.targetRole));

  if (wantsCustom) {
    const roadmapPayload = generateCustomRoadmap({
      candidate,
      targetRole: input.targetRole || "",
      techTrack: input.techTrack || "",
      experienceLevel: input.experienceLevel || "intermediate",
      jobDescription: input.jobDescription || "",
      customSkills: input.customSkills || [],
      targetWeeks: input.targetWeeks,
      hoursPerWeek: input.hoursPerWeek || 10,
    });
    return LearningRoadmap.create(roadmapPayload);
  }

  let analysis = null;

  if (input.analysisId) {
    if (!mongoose.Types.ObjectId.isValid(input.analysisId)) {
      const err = new Error("Invalid analysisId format.");
      err.statusCode = 400;
      throw err;
    }

    // Security & isolation check: ensure analysis belongs to THIS candidate
    analysis = await SkillGapAnalysis.findOne({
      _id: input.analysisId,
      candidateEmail: email.toLowerCase(),
    });

    if (!analysis) {
      const err = new Error(
        "Specified SkillGapAnalysis was not found for this candidate."
      );
      err.statusCode = 404;
      throw err;
    }
  } else {
    // Automatically select candidate's latest analysis
    analysis = await SkillGapAnalysis.findOne({
      candidateEmail: email.toLowerCase(),
    }).sort({ createdAt: -1 });

    if (!analysis) {
      const err = new Error(
        "No SkillGapAnalysis record found yet. Switch to 'Learn Any Role / Stack' to build a custom roadmap directly, or run a Skill Gap Analysis first."
      );
      err.statusCode = 400;
      throw err;
    }
  }

  const roadmapPayload = generateRoadmapFromAnalysis({
    candidate,
    analysis,
    targetWeeks: input.targetWeeks,
    hoursPerWeek: input.hoursPerWeek || 8,
  });

  const record = await LearningRoadmap.create(roadmapPayload);
  return record;
};

/**
 * Retrieves all learning roadmaps generated for a candidate.
 *
 * @param {string} email
 * @returns {Promise<LearningRoadmap[]>}
 */
export const getRoadmapsForCandidate = async (email, { includeArchived = false } = {}) => {
  await getProfileByEmail(email);

  const query = { candidateEmail: email.toLowerCase() };
  if (!includeArchived) {
    query.status = { $ne: "archived" };
  }

  const roadmaps = await LearningRoadmap.find(query).sort({ createdAt: -1 });

  return roadmaps;
};

/**
 * Retrieves a single roadmap by ID, enforcing candidate isolation.
 *
 * @param {string} email
 * @param {string} roadmapId
 * @returns {Promise<LearningRoadmap>}
 */
export const getRoadmapById = async (email, roadmapId) => {
  if (!mongoose.Types.ObjectId.isValid(roadmapId)) {
    const err = new Error("Invalid roadmapId format.");
    err.statusCode = 400;
    throw err;
  }

  const roadmap = await LearningRoadmap.findOne({
    _id: roadmapId,
    candidateEmail: email.toLowerCase(),
  });

  if (!roadmap) {
    const err = new Error("Roadmap not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }

  return roadmap;
};

/**
 * Updates a milestone's completion status and recalculates roadmap progress metrics.
 *
 * @param {string} email
 * @param {string} roadmapId
 * @param {string} milestoneId
 * @param {object} updateData - { status?: string, completed?: boolean }
 * @returns {Promise<LearningRoadmap>}
 */
export const updateMilestoneProgress = async (
  email,
  roadmapId,
  milestoneId,
  updateData
) => {
  if (!mongoose.Types.ObjectId.isValid(roadmapId)) {
    const err = new Error("Invalid roadmapId format.");
    err.statusCode = 400;
    throw err;
  }
  if (!mongoose.Types.ObjectId.isValid(milestoneId)) {
    const err = new Error("Invalid milestoneId format.");
    err.statusCode = 400;
    throw err;
  }

  const roadmap = await LearningRoadmap.findOne({
    _id: roadmapId,
    candidateEmail: email.toLowerCase(),
  });

  if (!roadmap) {
    const err = new Error("Roadmap not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }

  const milestone = roadmap.milestones.id(milestoneId);
  if (!milestone) {
    const err = new Error("Milestone not found in this roadmap.");
    err.statusCode = 404;
    throw err;
  }

  // Resolve target status only if explicitly provided
  if (updateData.status !== undefined || updateData.completed !== undefined) {
    const targetStatus =
      updateData.status ?? (updateData.completed ? "completed" : "pending");
    milestone.status = targetStatus;
    milestone.completedAt = targetStatus === "completed" ? new Date() : null;
  }

  // Save Proof-of-Work link / notes if provided
  if (updateData.proofLink !== undefined) {
    milestone.proofLink = updateData.proofLink;
    milestone.proofSubmittedAt = updateData.proofLink ? new Date() : null;
  }
  if (updateData.proofNotes !== undefined) {
    milestone.proofNotes = updateData.proofNotes;
  }

  // Recalculate progress metrics accurately
  const completedCount = roadmap.milestones.filter(
    (m) => m.status === "completed"
  ).length;

  roadmap.completedMilestones = completedCount;
  roadmap.progressPercentage =
    roadmap.totalMilestones > 0
      ? Math.round((completedCount / roadmap.totalMilestones) * 100)
      : 0;

  if (completedCount === roadmap.totalMilestones && roadmap.totalMilestones > 0) {
    roadmap.status = "completed";
  } else if (roadmap.status !== "archived") {
    roadmap.status = "active";
  }

  await roadmap.save();
  return roadmap;
};

/**
 * Attaches Proof-of-Work link and notes to a portfolio capstone project.
 */
export const updateProjectProof = async (email, roadmapId, projectId, updateData) => {
  if (!mongoose.Types.ObjectId.isValid(roadmapId) || !mongoose.Types.ObjectId.isValid(projectId)) {
    const err = new Error("Invalid roadmapId or projectId format.");
    err.statusCode = 400;
    throw err;
  }

  const roadmap = await LearningRoadmap.findOne({
    _id: roadmapId,
    candidateEmail: email.toLowerCase(),
  });
  if (!roadmap) {
    const err = new Error("Roadmap not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }

  const project = roadmap.portfolioProjects.id(projectId);
  if (!project) {
    const err = new Error("Portfolio project not found in this roadmap.");
    err.statusCode = 404;
    throw err;
  }

  if (updateData.proofLink !== undefined) {
    project.proofLink = updateData.proofLink;
    project.proofSubmittedAt = updateData.proofLink ? new Date() : null;
  }
  if (updateData.proofNotes !== undefined) {
    project.proofNotes = updateData.proofNotes;
  }

  await roadmap.save();
  return roadmap;
};

/**
 * Archives (soft-deletes) a learning roadmap.
 */
export const archiveRoadmapById = async (email, roadmapId) => {
  if (!mongoose.Types.ObjectId.isValid(roadmapId)) {
    const err = new Error("Invalid roadmapId format.");
    err.statusCode = 400;
    throw err;
  }
  const roadmap = await LearningRoadmap.findOneAndUpdate(
    { _id: roadmapId, candidateEmail: email.toLowerCase() },
    { status: "archived" },
    { returnDocument: "after" }
  );
  if (!roadmap) {
    const err = new Error("Roadmap not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }
  return roadmap;
};

/**
 * Permanently deletes a learning roadmap.
 */
export const deleteRoadmapById = async (email, roadmapId) => {
  if (!mongoose.Types.ObjectId.isValid(roadmapId)) {
    const err = new Error("Invalid roadmapId format.");
    err.statusCode = 400;
    throw err;
  }
  const deleted = await LearningRoadmap.findOneAndDelete({
    _id: roadmapId,
    candidateEmail: email.toLowerCase(),
  });
  if (!deleted) {
    const err = new Error("Roadmap not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }
  return deleted;
};

