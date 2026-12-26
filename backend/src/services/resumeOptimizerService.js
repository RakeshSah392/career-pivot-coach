/**
 * resumeOptimizerService.js
 *
 * Coordinates ATS resume optimization, live re-scoring on edits,
 * persistence in TailoredResume collection, and PDF/DOCX exports.
 */

import mongoose from "mongoose";
import TailoredResume from "../models/TailoredResume.js";
import AtsScoreCheck from "../models/AtsScoreCheck.js";
import { getProfileByEmail } from "./candidateService.js";
import { auditResumeForJd, optimizeResumeForJd } from "./resume/rewriter.js";
import { buildSectionWiseReview } from "./resume/sectionAdvisor.js";
import { scoreResumeForAts, evaluateResumeAts } from "./resume/atsScorer.js";
import { extractStructuredResume } from "./resume/structureExtractor.js";
import {
  generateAtsPdfBuffer,
  generateAtsDocxBuffer,
} from "./resume/exporter.js";

/**
 * Non-destructive Section-Wise Resume vs. JD Review.
 * Preserves EVERY section of the user's resume verbatim and outputs exact
 * KEEP / UPDATE / MISSING guidance per section.
 */
export const runSectionWiseReview = async (email, input) => {
  const candidate = await getProfileByEmail(email);
  const resumeText = (input.resumeText || candidate.resume?.extractedText || "").trim();
  const filename = input.filename || candidate.resume?.originalName || "Uploaded Resume";

  return buildSectionWiseReview({
    resumeText,
    filename,
    targetRole: input.targetRole,
    company: input.company || "",
    jobDescription: input.jobDescription,
    consentToAiProcessing: Boolean(input.consentToAiProcessing),
  });
};

/**
 * Standalone & JD-Matched Deterministic ATS Score Checker.
 * Persists result in AtsScoreCheck so users can compare multiple resumes side-by-side.
 */
export const runAtsScoreCheck = async (email, input) => {
  const candidate = await getProfileByEmail(email);
  const resumeText = (input.resumeText || candidate.resume?.extractedText || "").trim();
  if (!resumeText) {
    const err = new Error("Please upload a PDF/TXT resume or paste resume text to check its ATS score.");
    err.statusCode = 400;
    throw err;
  }

  const filename = (input.filename || candidate.resume?.originalName || "Resume.txt").slice(0, 180);
  const targetRole = (input.targetRole || "").trim();
  const jobDescription = (input.jobDescription || "").trim();

  const report = evaluateResumeAts({
    resumeText,
    targetRole,
    jobDescription,
    layoutAudit: input.layoutAudit || null,
  });

  const saved = await AtsScoreCheck.create({
    candidateId: candidate._id,
    candidateEmail: candidate.email,
    filename,
    targetRole,
    mode: report.mode,
    hasJobDescription: report.hasJobDescription,
    isRoleBenchmarked: Boolean(report.isRoleBenchmarked),
    benchmarkRole: report.benchmarkRole || "",
    hrVerdict: report.hrVerdict || "",
    hrVerdictLabel: report.hrVerdictLabel || "",
    hrVerdictReason: report.hrVerdictReason || "",
    hrAudit: report.hrAudit || null,
    layoutAudit: report.layoutAudit || null,
    knockoutChecks: report.knockoutChecks || [],
    jdPreview: jobDescription ? jobDescription.slice(0, 220) : "",
    overallScore: report.overallScore,
    pointsLostTotal: report.pointsLostTotal,
    targetScoreGoal: report.targetScoreGoal,
    grade: report.grade,
    formula: report.formula,
    factors: report.factors,
    scoreBreakdown: report.scoreBreakdown,
    deductions: report.deductions,
    improvementPlan: report.improvementPlan,
    lineFixes: report.lineFixes,
    missingSemanticTerms: report.missingSemanticTerms,
    matchedKeywords: report.matchedKeywords,
    missingKeywords: report.missingKeywords,
    sectionInventory: report.sectionInventory,
    stats: report.stats,
    warnings: report.warnings,
    checks: report.checks,
  });

  return saved;
};

export const getAtsScoreChecks = async (email) => {
  await getProfileByEmail(email);
  return AtsScoreCheck.find({
    candidateEmail: email.toLowerCase(),
  })
    .sort({ createdAt: -1 })
    .limit(30);
};

export const deleteAtsScoreCheck = async (email, checkId) => {
  if (!mongoose.Types.ObjectId.isValid(checkId)) {
    const err = new Error("Invalid checkId format.");
    err.statusCode = 400;
    throw err;
  }
  const deleted = await AtsScoreCheck.findOneAndDelete({
    _id: checkId,
    candidateEmail: email.toLowerCase(),
  });
  if (!deleted) {
    const err = new Error("ATS score check record not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }
  return deleted;
};

export const runAtsAudit = async (email, input) => {
  const candidate = await getProfileByEmail(email);
  return auditResumeForJd({
    candidate,
    targetRole: input.targetRole,
    company: input.company || "",
    jobDescription: input.jobDescription,
    consentToAiProcessing: Boolean(input.consentToAiProcessing),
  });
};

export const createTailoredResume = async (email, input) => {
  const candidate = await getProfileByEmail(email);
  const payload = await optimizeResumeForJd({
    candidate,
    targetRole: input.targetRole,
    company: input.company || "",
    jobDescription: input.jobDescription,
    approvedKeywords: input.approvedKeywords || [],
    autoRefine: Boolean(input.autoRefine),
    pruneIrrelevantSkills: Boolean(input.pruneIrrelevantSkills),
    consentToAiProcessing: Boolean(input.consentToAiProcessing),
  });
  return TailoredResume.create(payload);
};

export const getTailoredResumes = async (email) => {
  await getProfileByEmail(email);
  return TailoredResume.find({
    candidateEmail: email.toLowerCase(),
  }).sort({ createdAt: -1 });
};

export const getTailoredResumeById = async (email, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error("Invalid tailoredResumeId format.");
    err.statusCode = 400;
    throw err;
  }
  const doc = await TailoredResume.findOne({
    _id: id,
    candidateEmail: email.toLowerCase(),
  });
  if (!doc) {
    const err = new Error("Tailored resume not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }
  return doc;
};

/**
 * Saves user edits (e.g., after replacing [X%] placeholders with real metrics)
 * and re-scores the updated text against the original JD.
 */
export const updateTailoredResumeText = async (email, id, tailoredText) => {
  const doc = await getTailoredResumeById(email, id);
  const candidate = await getProfileByEmail(email);
  const fallback = {
    fullName: candidate.fullName || "",
    email: candidate.email || "",
    currentTitle: candidate.currentTitle || "",
    skills: candidate.skills || [],
  };

  const newScore = scoreResumeForAts({
    resumeText: tailoredText,
    targetRole: doc.targetRole,
    jobDescription: doc.jobDescriptionRaw,
    candidateFallback: fallback,
  });

  doc.tailoredText = tailoredText.trim();
  doc.structuredTailored = extractStructuredResume(doc.tailoredText, fallback);
  doc.tailoredScore = newScore;
  doc.scoreDelta = newScore.overallScore - doc.baselineScore.overallScore;
  await doc.save();
  return doc;
};

export const deleteTailoredResume = async (email, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error("Invalid tailoredResumeId format.");
    err.statusCode = 400;
    throw err;
  }
  const deleted = await TailoredResume.findOneAndDelete({
    _id: id,
    candidateEmail: email.toLowerCase(),
  });
  if (!deleted) {
    const err = new Error("Tailored resume not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }
  return deleted;
};

export const exportTailoredResumeFile = async (email, id, format) => {
  const doc = await getTailoredResumeById(email, id);
  const slug = (doc.targetRole || "resume")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "resume";

  if (format === "pdf") {
    return {
      buffer: generateAtsPdfBuffer(doc.tailoredText, `${doc.targetRole} - ATS Resume`),
      mimeType: "application/pdf",
      filename: `${slug}-ats-resume.pdf`,
    };
  }
  if (format === "docx") {
    return {
      buffer: generateAtsDocxBuffer(doc.tailoredText, `${doc.targetRole} - ATS Resume`),
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      filename: `${slug}-ats-resume.docx`,
    };
  }
  const err = new Error("Unsupported export format. Use 'pdf' or 'docx'.");
  err.statusCode = 400;
  throw err;
};
