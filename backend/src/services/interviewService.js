/**
 * interviewService.js
 *
 * Domain service coordinating Interview Session lifecycle:
 * generation, answer evaluation, progress tracking, and finalization.
 */

import mongoose from "mongoose";
import InterviewSession from "../models/InterviewSession.js";
import SkillGapAnalysis from "../models/SkillGapAnalysis.js";
import { getProfileByEmail } from "./candidateService.js";
import {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  evaluateFollowUpAnswer,
  generateQuestionHint,
  rephraseInterviewQuestion,
} from "./ai/interviewEngine.js";
import { getInterviewTipsForRole, inferDomainFromRole } from "./ai/tipsEngine.js";
import { generateOutreachPackage } from "./ai/outreachEngine.js";

/**
 * Creates and persists a new mock interview session with tailored questions.
 *
 * @param {string} email - Candidate's email identifier
 * @param {object} [input={}] - { interviewType?: string, questionCount?: number, targetRole?: string }
 * @returns {Promise<InterviewSession>}
 */
export const createSession = async (email, input = {}) => {
  const candidate = await getProfileByEmail(email);

  // Retrieve candidate's latest skill gap analysis to identify exact targets
  const latestAnalysis = await SkillGapAnalysis.findOne({
    candidateEmail: email.toLowerCase(),
  }).sort({ createdAt: -1 });

  const techStacks = Array.isArray(input.techStacks)
    ? Array.from(new Set(input.techStacks.map((s) => s.trim()).filter(Boolean))).slice(0, 12)
    : [];
  const seniority = input.seniority || "mid";

  const targetRole =
    input.targetRole ||
    latestAnalysis?.targetRole ||
    candidate.targetRole ||
    "Software Engineer";

  // Only inherit SkillGapAnalysis gapSkills if its targetRole actually aligns with the
  // chosen interview targetRole (prevents stale Cloud/AWS gapSkills leaking into MERN/React!).
  const analysisMatchesRole =
    latestAnalysis &&
    (!input.targetRole ||
      latestAnalysis.targetRole?.toLowerCase().includes(targetRole.toLowerCase()) ||
      targetRole.toLowerCase().includes((latestAnalysis.targetRole || "").toLowerCase()));

  let gapSkills = [];
  if (techStacks.length === 0 && analysisMatchesRole && latestAnalysis?.skillEvaluations) {
    gapSkills = latestAnalysis.skillEvaluations
      .filter((e) => e.gapPriority !== "NONE")
      .map((e) => e.skill);
  }

  // Fallback to declared profile skills only when no explicit techStacks were selected
  if (techStacks.length === 0 && gapSkills.length === 0 && candidate.skills) {
    gapSkills = candidate.skills;
  }

  const roleDomain =
    (analysisMatchesRole ? latestAnalysis?.roleDomain : null) || inferDomainFromRole(targetRole);
  const consentToAiProcessing = Boolean(input.consentToAiProcessing);

  // Rolling 8-session cooldown window: avoid exact question repeats, track recent subtopics,
  // and identify weak subtopics (score < 70/100) for spaced-repetition prioritization.
  const recentSessions = await InterviewSession.find({
    candidateEmail: email.toLowerCase(),
  })
    .sort({ createdAt: -1 })
    .limit(8)
    .select("questions.questionText questions.subtopic questions.evaluation.overallQuestionScore")
    .lean();

  const avoidQuestionTexts = [];
  const recentSubtopics = [];
  const subtopicScores = new Map();

  for (const s of recentSessions) {
    for (const q of s.questions || []) {
      if (q.questionText) avoidQuestionTexts.push(q.questionText);
      if (q.subtopic) {
        recentSubtopics.push(q.subtopic);
        const score = q.evaluation?.overallQuestionScore;
        if (typeof score === "number") {
          if (!subtopicScores.has(q.subtopic)) subtopicScores.set(q.subtopic, []);
          subtopicScores.get(q.subtopic).push(score);
        }
      }
    }
  }

  const weakSubtopics = [];
  for (const [sub, scores] of subtopicScores.entries()) {
    const avg = scores.reduce((sum, v) => sum + v, 0) / scores.length;
    if (avg < 70) weakSubtopics.push(sub);
  }

  const { questions, metadata } = await generateInterviewQuestions({
    gapSkills,
    techStacks,
    seniority,
    targetRole,
    roleDomain,
    yearsOfExperience: candidate.yearsOfExperience || 0,
    interviewType: input.interviewType || "technical",
    questionCount: input.questionCount || 3,
    avoidQuestionTexts,
    weakSubtopics,
    recentSubtopics,
    consentToAiProcessing,
  });

  const session = await InterviewSession.create({
    candidateId: candidate._id,
    candidateEmail: candidate.email,
    targetRole,
    roleDomain,
    interviewType: input.interviewType || "technical",
    techStacks,
    seniority,
    consentToAiProcessing,
    status: "in_progress",
    totalQuestions: questions.length,
    answeredQuestions: 0,
    overallScore: 0,
    readinessAssessment: "NOT_ASSESSED",
    questions,
    metadata,
  });

  return session;
};

/**
 * Retrieves all interview sessions for a candidate.
 *
 * @param {string} email
 * @returns {Promise<InterviewSession[]>}
 */
export const getSessionsForCandidate = async (email, { includeAbandoned = false } = {}) => {
  await getProfileByEmail(email);

  const query = { candidateEmail: email.toLowerCase() };
  if (!includeAbandoned) {
    query.status = { $ne: "abandoned" };
  }

  const sessions = await InterviewSession.find(query).sort({ createdAt: -1 });

  return sessions;
};

/**
 * Retrieves a single interview session by ID, enforcing candidate isolation.
 *
 * @param {string} email
 * @param {string} sessionId
 * @returns {Promise<InterviewSession>}
 */
export const getSessionById = async (email, sessionId) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    const err = new Error("Invalid sessionId format.");
    err.statusCode = 400;
    throw err;
  }

  const session = await InterviewSession.findOne({
    _id: sessionId,
    candidateEmail: email.toLowerCase(),
  });

  if (!session) {
    const err = new Error("Interview session not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }

  return session;
};

/**
 * Submits an answer to a specific question within a session, evaluates it,
 * and updates the running session score.
 *
 * @param {string} email
 * @param {string} sessionId
 * @param {object} input - { questionId, answerText }
 * @returns {Promise<object>} Evaluated question and updated session status
 */
export const submitQuestionAnswer = async (email, sessionId, input) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    const err = new Error("Invalid sessionId format.");
    err.statusCode = 400;
    throw err;
  }
  if (!mongoose.Types.ObjectId.isValid(input.questionId)) {
    const err = new Error("Invalid questionId format.");
    err.statusCode = 400;
    throw err;
  }

  const session = await InterviewSession.findOne({
    _id: sessionId,
    candidateEmail: email.toLowerCase(),
  });

  if (!session) {
    const err = new Error("Interview session not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }

  if (session.status === "completed") {
    const err = new Error("Cannot submit answers to an already completed interview session.");
    err.statusCode = 400;
    throw err;
  }

  const question = session.questions.id(input.questionId);
  if (!question) {
    const err = new Error("Question not found in this interview session.");
    err.statusCode = 404;
    throw err;
  }

  // 1. Evaluate answer (Semantic LLM if consented & configured, else anti-buzzword deterministic rubric)
  //    + generate 1 adaptive follow-up question.
  const { evaluation, followUp } = await evaluateInterviewAnswer({
    question,
    answerText: input.answerText,
    targetRole: session.targetRole,
    consentToAiProcessing: Boolean(session.consentToAiProcessing),
  });

  // 2. Persist answer, evaluation, and adaptive follow-up on question subdocument
  // Apply small hint penalty (-5 pts per hint, capped at -15) if hints were used.
  if (question.hintsUsed > 0 && evaluation?.overallQuestionScore > 0) {
    const hintPenalty = Math.min(15, question.hintsUsed * 5);
    evaluation.overallQuestionScore = Math.max(0, evaluation.overallQuestionScore - hintPenalty);
    evaluation.evaluationNotes = `${evaluation.evaluationNotes} (Includes -${hintPenalty} pt adjustment for ${question.hintsUsed} hint(s) used.)`;
  }

  question.userAnswer = input.answerText.trim();
  question.answeredAt = new Date();
  question.evaluation = evaluation;
  question.followUp = followUp;
  question.followUpHistory = followUp ? [followUp] : [];

  // 3. Recalculate answered count and running average score
  const evaluatedQuestions = session.questions.filter((q) => q.evaluation !== null);
  session.answeredQuestions = evaluatedQuestions.length;

  const totalScore = evaluatedQuestions.reduce(
    (acc, q) => acc + q.evaluation.overallQuestionScore,
    0
  );
  session.overallScore = Math.round(totalScore / evaluatedQuestions.length);

  await session.save();

  return {
    questionId: question._id,
    questionText: question.questionText,
    targetSkill: question.targetSkill,
    evaluation: question.evaluation,
    followUp: question.followUp,
    sampleAnswerOutline: question.sampleAnswerOutline,
    sessionMetrics: {
      answeredQuestions: session.answeredQuestions,
      totalQuestions: session.totalQuestions,
      runningOverallScore: session.overallScore,
    },
  };
};

/**
 * Evaluates a candidate's response to an adaptive follow-up question.
 */
export const submitFollowUpAnswer = async (email, sessionId, input) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId) || !mongoose.Types.ObjectId.isValid(input.questionId)) {
    const err = new Error("Invalid sessionId or questionId format.");
    err.statusCode = 400;
    throw err;
  }

  const session = await InterviewSession.findOne({
    _id: sessionId,
    candidateEmail: email.toLowerCase(),
  });
  if (!session) {
    const err = new Error("Interview session not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }

  const question = session.questions.id(input.questionId);
  if (!question) {
    const err = new Error("Question not found in this interview session.");
    err.statusCode = 404;
    throw err;
  }
  if (!question.followUp?.questionText) {
    const err = new Error("Submit the primary answer before answering the follow-up question.");
    err.statusCode = 400;
    throw err;
  }

  const turnNumber = Math.max(1, question.followUpHistory?.length || 1);
  const { score, feedback, nextFollowUp } = await evaluateFollowUpAnswer({
    question,
    followUpQuestion: question.followUp,
    answerText: input.answerText,
    turnNumber,
    consentToAiProcessing: Boolean(session.consentToAiProcessing),
  });

  question.followUp.userAnswer = input.answerText.trim();
  question.followUp.answeredAt = new Date();
  question.followUp.score = score;
  question.followUp.feedback = feedback;

  if (Array.isArray(question.followUpHistory) && question.followUpHistory.length > 0) {
    const lastIdx = question.followUpHistory.length - 1;
    question.followUpHistory[lastIdx].userAnswer = question.followUp.userAnswer;
    question.followUpHistory[lastIdx].answeredAt = question.followUp.answeredAt;
    question.followUpHistory[lastIdx].score = score;
    question.followUpHistory[lastIdx].feedback = feedback;
  } else {
    question.followUpHistory = [{ ...question.followUp.toObject?.() || question.followUp }];
  }

  // Multi-turn deep dive (up to 3 probes per question)
  let activeFollowUp = question.followUp;
  if (nextFollowUp && question.followUpHistory.length < 3) {
    const nextEntry = {
      ...nextFollowUp,
      userAnswer: null,
      answeredAt: null,
      score: null,
      feedback: "",
    };
    question.followUpHistory.push(nextEntry);
    question.followUp = nextEntry;
    activeFollowUp = question.followUp;
  }

  await session.save();
  return {
    questionId: question._id,
    followUp: activeFollowUp,
    followUpHistory: question.followUpHistory,
    completedTurnScore: score,
    completedTurnFeedback: feedback,
  };
};

/**
 * Generates an interviewer hint for a question and records `hintsUsed`.
 */
export const requestQuestionHint = async (email, sessionId, questionId) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId) || !mongoose.Types.ObjectId.isValid(questionId)) {
    const err = new Error("Invalid sessionId or questionId format.");
    err.statusCode = 400;
    throw err;
  }
  const session = await InterviewSession.findOne({
    _id: sessionId,
    candidateEmail: email.toLowerCase(),
  });
  if (!session) {
    const err = new Error("Interview session not found.");
    err.statusCode = 404;
    throw err;
  }
  const question = session.questions.id(questionId);
  if (!question) {
    const err = new Error("Question not found in session.");
    err.statusCode = 404;
    throw err;
  }

  const hintText = await generateQuestionHint({
    question,
    hintsUsed: question.hintsUsed || 0,
    targetRole: session.targetRole,
    consentToAiProcessing: Boolean(session.consentToAiProcessing),
  });

  question.hintsUsed = (question.hintsUsed || 0) + 1;
  question.hints = [...(question.hints || []), hintText];
  await session.save();

  return {
    questionId: question._id,
    hintText,
    hintsUsed: question.hintsUsed,
    hints: question.hints,
  };
};

/**
 * Rephrases a question in clearer conversational English.
 */
export const rephraseSessionQuestion = async (email, sessionId, questionId) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId) || !mongoose.Types.ObjectId.isValid(questionId)) {
    const err = new Error("Invalid sessionId or questionId format.");
    err.statusCode = 400;
    throw err;
  }
  const session = await InterviewSession.findOne({
    _id: sessionId,
    candidateEmail: email.toLowerCase(),
  });
  if (!session) {
    const err = new Error("Interview session not found.");
    err.statusCode = 404;
    throw err;
  }
  const question = session.questions.id(questionId);
  if (!question) {
    const err = new Error("Question not found in session.");
    err.statusCode = 404;
    throw err;
  }

  const rephrasedText = await rephraseInterviewQuestion({
    question,
    targetRole: session.targetRole,
    consentToAiProcessing: Boolean(session.consentToAiProcessing),
  });

  return {
    questionId: question._id,
    rephrasedText,
  };
};

/**
 * Returns field-specific interview tips based on target role or explicit domain.
 */
export const getTipsForCandidate = async (email, { role, domain } = {}) => {
  const candidate = await getProfileByEmail(email);
  const targetRole = role || candidate.targetRole || "Software Engineer";
  return getInterviewTipsForRole({ targetRole, roleDomain: domain || null });
};

/**
 * Generates grounded cover letter, LinkedIn DM, and cold email drafts.
 */
export const generateOutreachForCandidate = async (email, input) => {
  const candidate = await getProfileByEmail(email);
  return generateOutreachPackage({
    candidate,
    targetRole: input.targetRole,
    company: input.company || "",
    recruiterName: input.recruiterName || "",
    jobDescription: input.jobDescription,
    tone: input.tone || "concise",
    consentToAiProcessing: Boolean(input.consentToAiProcessing),
  });
};

/**
 * Finalizes an interview session, calculates final readiness assessment,
 * and consolidates feedback.
 *
 * @param {string} email
 * @param {string} sessionId
 * @returns {Promise<InterviewSession>} Finalized session
 */
export const finalizeSession = async (email, sessionId) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    const err = new Error("Invalid sessionId format.");
    err.statusCode = 400;
    throw err;
  }

  const session = await InterviewSession.findOne({
    _id: sessionId,
    candidateEmail: email.toLowerCase(),
  });

  if (!session) {
    const err = new Error("Interview session not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }

  if (session.status === "completed") {
    return session; // idempotent return if already finalized
  }

  const answeredQuestions = session.questions.filter((q) => q.evaluation !== null);
  if (answeredQuestions.length === 0) {
    const err = new Error(
      "Cannot finalize interview session. Please answer at least one question before completing."
    );
    err.statusCode = 400;
    throw err;
  }

  // 1. Calculate overall score
  const totalScore = answeredQuestions.reduce(
    (acc, q) => acc + q.evaluation.overallQuestionScore,
    0
  );
  const finalScore = Math.round(totalScore / answeredQuestions.length);

  // 2. Assign readiness assessment & 5-level Hire Verdict
  let readinessAssessment = "NEEDS_PRACTICE";
  if (finalScore >= 80) {
    readinessAssessment = "INTERVIEW_READY";
  } else if (finalScore >= 60) {
    readinessAssessment = "COMPETITIVE";
  }

  // 3. Consolidate strengths, critical improvements, weak subtopics, 5D averages & delivery metrics
  const keyStrengthsSet = new Set();
  const criticalGapsSet = new Set();
  const strongSkillsSet = new Set();
  const weakSkillsSet = new Set();
  const weakSubtopicsSet = new Set();
  let redFlagCount = 0;

  let sumDepth = 0;
  let sumProb = 0;
  let sumCode = 0;
  let sumEdge = 0;
  let sumComm = 0;
  let totalWords = 0;
  let totalFillers = 0;
  let starPassedCount = 0;
  let starTotalCount = 0;

  for (const q of answeredQuestions) {
    const qScore = q.evaluation?.overallQuestionScore ?? 0;
    if (qScore >= 75) {
      strongSkillsSet.add(q.targetSkill);
    } else if (qScore < 65) {
      weakSkillsSet.add(q.targetSkill);
    }
    if (qScore < 70 && q.subtopic) {
      weakSubtopicsSet.add(q.subtopic);
    }
    if (q.evaluation?.redFlagsDetected?.length) {
      redFlagCount += q.evaluation.redFlagsDetected.length;
    }
    if (q.evaluation?.strengths) {
      q.evaluation.strengths.forEach((s) => keyStrengthsSet.add(s));
    }
    if (q.evaluation?.improvements) {
      q.evaluation.improvements.forEach((i) => criticalGapsSet.add(i));
    }

    const r5 = q.evaluation?.rubric5D || {};
    sumDepth += r5.technicalDepth ?? q.evaluation?.correctness ?? qScore;
    sumProb += r5.problemSolving ?? q.evaluation?.practicalUnderstanding ?? qScore;
    sumCode += r5.codeQuality ?? q.evaluation?.practicalUnderstanding ?? qScore;
    sumEdge += r5.edgeCases ?? q.evaluation?.practicalUnderstanding ?? qScore;
    sumComm += r5.communication ?? q.evaluation?.clarity ?? qScore;

    const dm = q.evaluation?.deliveryMetrics || {};
    totalWords += dm.wordCount || String(q.userAnswer || "").split(/\s+/).filter(Boolean).length;
    totalFillers += dm.fillerCount || 0;
    if (dm.starCheck?.isBehavioral) {
      starTotalCount += 1;
      if (dm.starCheck.passed) starPassedCount += 1;
    }
  }

  let hireVerdict = "No Hire";
  if (finalScore >= 85 && redFlagCount === 0) {
    hireVerdict = "Strong Hire";
  } else if (finalScore >= 74 && redFlagCount <= 1) {
    hireVerdict = "Hire";
  } else if (finalScore >= 62) {
    hireVerdict = "Lean Hire";
  } else if (finalScore >= 48) {
    hireVerdict = "Lean No Hire";
  }

  const count = answeredQuestions.length;
  const rubric5DAverages = {
    technicalDepth: Math.round(sumDepth / count),
    problemSolving: Math.round(sumProb / count),
    codeQuality: Math.round(sumCode / count),
    edgeCases: Math.round(sumEdge / count),
    communication: Math.round(sumComm / count),
  };
  const deliverySummary = {
    totalWords,
    avgWordsPerAnswer: Math.round(totalWords / count),
    totalFillers,
    starPassedCount,
    starTotalCount,
  };

  const weakSkills = Array.from(weakSkillsSet);
  const weakSubtopics = Array.from(weakSubtopicsSet);
  const strongSkills = Array.from(strongSkillsSet);

  const recommendedPractice = [];
  if (weakSkills.length > 0) {
    recommendedPractice.push({
      label: `Practice ${weakSkills.slice(0, 2).join(" & ")} Challenges`,
      reason: "Try Find-the-Bug, Predict-the-Output, and Edge-Case drills tailored to your weakest topics.",
      path: "/dsa",
    });
  }
  recommendedPractice.push({
    label: "Review Interview Recovery Scripts",
    reason: "Use the 90-second intro formula and 'when you don't know' scripts to stay sharp under pressure.",
    path: "/tips",
  });
  if (finalScore < 75) {
    recommendedPractice.push({
      label: "Follow Targeted Learning Roadmap",
      reason: `Build deeper mastery for ${session.targetRole} before retaking this ${session.seniority || "mid"} mock round.`,
      path: "/roadmap",
    });
  }

  const verdictLine =
    readinessAssessment === "INTERVIEW_READY"
      ? "Strong performance — focus on crisp pacing and trade-off stories for live rounds."
      : readinessAssessment === "COMPETITIVE"
      ? "Solid foundation — tightening 1–2 weak areas will push you into interview-ready territory."
      : "Good baseline practice — revisit fundamentals on the weak topics below and retry a fresh non-repeating round.";

  session.overallScore = finalScore;
  session.readinessAssessment = readinessAssessment;
  session.hireVerdict = hireVerdict;
  session.status = "completed";
  session.completedAt = new Date();
  session.summaryFeedback = {
    keyStrengths: Array.from(keyStrengthsSet).slice(0, 5),
    criticalGaps: Array.from(criticalGapsSet).slice(0, 5),
    weakSkills,
    weakSubtopics,
    strongSkills,
    rubric5DAverages,
    deliverySummary,
    recommendedPractice,
    overallNotes: `Completed ${answeredQuestions.length}/${session.totalQuestions} questions for ${session.targetRole} (${session.seniority || "mid"}) with ${finalScore}/100 — ${hireVerdict}${redFlagCount ? ` · ${redFlagCount} technical flag(s) caught` : ""}. ${verdictLine}`,
  };

  await session.save();
  return session;
};

/**
 * Archives (marks abandoned) an interview session.
 */
export const archiveSessionById = async (email, sessionId) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    const err = new Error("Invalid sessionId format.");
    err.statusCode = 400;
    throw err;
  }
  const session = await InterviewSession.findOneAndUpdate(
    { _id: sessionId, candidateEmail: email.toLowerCase() },
    { status: "abandoned" },
    { returnDocument: "after" }
  );
  if (!session) {
    const err = new Error("Interview session not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }
  return session;
};

/**
 * Permanently deletes an interview session.
 */
export const deleteSessionById = async (email, sessionId) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    const err = new Error("Invalid sessionId format.");
    err.statusCode = 400;
    throw err;
  }
  const deleted = await InterviewSession.findOneAndDelete({
    _id: sessionId,
    candidateEmail: email.toLowerCase(),
  });
  if (!deleted) {
    const err = new Error("Interview session not found for this candidate.");
    err.statusCode = 404;
    throw err;
  }
  return deleted;
};

