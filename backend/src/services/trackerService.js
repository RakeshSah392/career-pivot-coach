/**
 * trackerService.js
 *
 * Manages Job Application Tracker CRUD and computes the
 * Before/After Proof Analytics snapshot across all platform collections.
 */

import mongoose from "mongoose";
import JobApplication from "../models/JobApplication.js";
import TailoredResume from "../models/TailoredResume.js";
import SkillGapAnalysis from "../models/SkillGapAnalysis.js";
import LearningRoadmap from "../models/LearningRoadmap.js";
import InterviewSession from "../models/InterviewSession.js";
import DsaProgress from "../models/DsaProgress.js";
import GameStats from "../models/GameStats.js";
import { getProfileByEmail } from "./candidateService.js";

// ─── Job Application CRUD ─────────────────────────────────────────────────────

export const createApplication = async (email, input) => {
  const candidate = await getProfileByEmail(email);

  let tailoredResumeId = null;
  if (input.tailoredResumeId && mongoose.Types.ObjectId.isValid(input.tailoredResumeId)) {
    const owned = await TailoredResume.findOne({
      _id: input.tailoredResumeId,
      candidateEmail: email.toLowerCase(),
    }).select("_id");
    if (owned) tailoredResumeId = owned._id;
  }

  return JobApplication.create({
    candidateId: candidate._id,
    candidateEmail: candidate.email,
    company: input.company,
    role: input.role,
    stage: input.stage || "saved",
    jobUrl: input.jobUrl || "",
    salaryRange: input.salaryRange || "",
    location: input.location || "",
    jobDescription: input.jobDescription || "",
    tailoredResumeId,
    notes: input.notes || "",
    appliedAt: input.stage && input.stage !== "saved" ? new Date() : null,
  });
};

export const listApplications = async (email) => {
  await getProfileByEmail(email);
  return JobApplication.find({ candidateEmail: email.toLowerCase() })
    .populate("tailoredResumeId", "targetRole baselineScore.overallScore tailoredScore.overallScore scoreDelta")
    .sort({ updatedAt: -1 });
};

export const updateApplication = async (email, id, updates) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error("Invalid applicationId format.");
    err.statusCode = 400;
    throw err;
  }

  const app = await JobApplication.findOne({
    _id: id,
    candidateEmail: email.toLowerCase(),
  });
  if (!app) {
    const err = new Error("Job application not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }

  const fields = ["company", "role", "stage", "jobUrl", "salaryRange", "location", "jobDescription", "notes"];
  for (const key of fields) {
    if (updates[key] !== undefined) app[key] = updates[key];
  }

  if (updates.stage && updates.stage !== "saved" && !app.appliedAt) {
    app.appliedAt = new Date();
  }

  if (updates.tailoredResumeId !== undefined) {
    if (!updates.tailoredResumeId) {
      app.tailoredResumeId = null;
    } else if (mongoose.Types.ObjectId.isValid(updates.tailoredResumeId)) {
      const owned = await TailoredResume.findOne({
        _id: updates.tailoredResumeId,
        candidateEmail: email.toLowerCase(),
      }).select("_id");
      app.tailoredResumeId = owned ? owned._id : null;
    }
  }

  await app.save();
  return app;
};

export const deleteApplication = async (email, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error("Invalid applicationId format.");
    err.statusCode = 400;
    throw err;
  }
  const deleted = await JobApplication.findOneAndDelete({
    _id: id,
    candidateEmail: email.toLowerCase(),
  });
  if (!deleted) {
    const err = new Error("Job application not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }
  return deleted;
};

// ─── Before/After Proof Analytics Aggregator ──────────────────────────────────

/**
 * Pure helper computing first-vs-latest proof metrics from arrays of records.
 * Exported so automated tests can verify aggregation math directly without MongoDB.
 */
export const computeProofMetrics = ({
  tailoredResumes = [],
  analyses = [],
  roadmaps = [],
  interviews = [],
  dsaProgress = null,
  gameStats = null,
  applications = [],
}) => {
  // Sort ascending chronologically for first -> latest comparison
  const byTimeAsc = (arr) =>
    [...arr].sort(
      (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
    );

  // 1. ATS Score Lift
  const atsSorted = byTimeAsc(tailoredResumes);
  const firstAts = atsSorted[0]?.baselineScore?.overallScore ?? null;
  const latestAts = atsSorted.length
    ? atsSorted[atsSorted.length - 1]?.tailoredScore?.overallScore ?? null
    : null;
  const atsDelta = firstAts !== null && latestAts !== null ? latestAts - firstAts : 0;

  // 2. Skill Gap Readiness Lift
  const analysisSorted = byTimeAsc(analyses);
  const firstReadiness = analysisSorted[0]?.summary?.matchScore ?? null;
  const latestReadiness = analysisSorted.length
    ? analysisSorted[analysisSorted.length - 1]?.summary?.matchScore ?? null
    : null;
  const readinessDelta =
    firstReadiness !== null && latestReadiness !== null
      ? latestReadiness - firstReadiness
      : 0;

  // 3. Mock Interview Score Lift (only sessions with >= 1 answered question)
  const scoredInterviews = byTimeAsc(
    interviews.filter((s) => (s.answeredQuestions || 0) > 0)
  );
  const firstInterview = scoredInterviews[0]?.overallScore ?? null;
  const latestInterview = scoredInterviews.length
    ? scoredInterviews[scoredInterviews.length - 1]?.overallScore ?? null
    : null;
  const interviewDelta =
    firstInterview !== null && latestInterview !== null
      ? latestInterview - firstInterview
      : 0;

  // 4. Roadmap Progress
  const latestRoadmap = roadmaps[0] || null;
  const completedMilestones = roadmaps.reduce(
    (acc, r) => acc + (r.completedMilestones || 0),
    0
  );
  const totalMilestones = roadmaps.reduce(
    (acc, r) => acc + (r.totalMilestones || 0),
    0
  );

  // 5. DSA & Practice Stats
  const dsaSolved = dsaProgress?.solvedCount || 0;
  const dsaRevisit = dsaProgress?.revisitCount || 0;
  const dsaBookmarks = dsaProgress?.bookmarkCount || 0;
  const studyStreakDays = dsaProgress?.currentStreakDays || 0;

  // 6. Game Stats
  const bestGameScore = (gameStats?.games || []).reduce(
    (max, g) => Math.max(max, g.highScore || 0),
    0
  );
  const totalGamePlays = gameStats?.totalPlays || 0;

  // 7. Job Funnel Counts
  const funnel = {
    saved: 0,
    applied: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    total: applications.length,
  };
  for (const app of applications) {
    if (funnel[app.stage] !== undefined) funnel[app.stage]++;
  }

  return {
    ats: {
      before: firstAts,
      after: latestAts,
      delta: atsDelta,
      runs: tailoredResumes.length,
    },
    readiness: {
      before: firstReadiness,
      after: latestReadiness,
      delta: readinessDelta,
      runs: analyses.length,
    },
    interviews: {
      before: firstInterview,
      after: latestInterview,
      delta: interviewDelta,
      sessions: scoredInterviews.length,
    },
    roadmap: {
      latestProgressPercentage: latestRoadmap?.progressPercentage || 0,
      completedMilestones,
      totalMilestones,
      count: roadmaps.length,
    },
    practice: {
      solved: dsaSolved,
      revisit: dsaRevisit,
      bookmarked: dsaBookmarks,
      studyStreakDays,
    },
    games: {
      bestHighScore: bestGameScore,
      totalPlays: totalGamePlays,
      breakdown: gameStats?.games || [],
    },
    funnel,
    generatedAt: new Date().toISOString(),
  };
};

export const getProofAnalytics = async (email) => {
  await getProfileByEmail(email);
  const lower = email.toLowerCase();

  const [
    tailoredResumes,
    analyses,
    roadmaps,
    interviews,
    dsaProgress,
    gameStats,
    applications,
  ] = await Promise.all([
    TailoredResume.find({ candidateEmail: lower })
      .select("baselineScore.overallScore tailoredScore.overallScore createdAt")
      .lean(),
    SkillGapAnalysis.find({ candidateEmail: lower, isArchived: { $ne: true } })
      .select("summary.matchScore createdAt")
      .lean(),
    LearningRoadmap.find({ candidateEmail: lower, status: { $ne: "archived" } })
      .select("progressPercentage completedMilestones totalMilestones createdAt")
      .sort({ createdAt: -1 })
      .lean(),
    InterviewSession.find({ candidateEmail: lower, status: { $ne: "abandoned" } })
      .select("overallScore answeredQuestions createdAt")
      .lean(),
    DsaProgress.findOne({ candidateEmail: lower }).lean(),
    GameStats.findOne({ candidateEmail: lower }).lean(),
    JobApplication.find({ candidateEmail: lower }).select("stage").lean(),
  ]);

  return computeProofMetrics({
    tailoredResumes,
    analyses,
    roadmaps,
    interviews,
    dsaProgress,
    gameStats,
    applications,
  });
};
