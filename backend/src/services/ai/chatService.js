/**
 * chatService.js
 *
 * UID/Email-Scoped Site-Aware RAG Chatbot Service.
 *
 * Security & Privacy:
 * - Queries ONLY the authenticated user's own MongoDB records (strictly scoped by candidateEmail).
 * - Never leaks raw PII (emails/phones/addresses) or other users' data to remote AI providers;
 *   applies `redactPersonalInformation` to user messages and history before any external call.
 * - Uses Phase 1 `ragEngine.js` (`retrieveRelevantContext`) over `siteKnowledge.js`.
 * - Uses Phase 1 `provider.js` (`task: "site_assistant"`, tier `"fast"`) with Zod v4 validation.
 * - Falls back cleanly to a smart deterministic answer grounded in retrieved RAG chunks
 *   and the user's live pipeline state whenever consent is off, offline, or providers fail.
 */

import { z } from "zod";
import CandidateProfile from "../../models/CandidateProfile.js";
import SkillGapAnalysis from "../../models/SkillGapAnalysis.js";
import LearningRoadmap from "../../models/LearningRoadmap.js";
import InterviewSession from "../../models/InterviewSession.js";
import TailoredResume from "../../models/TailoredResume.js";
import JobApplication from "../../models/JobApplication.js";
import DsaProgress from "../../models/DsaProgress.js";
import { retrieveRelevantContext } from "./ragEngine.js";
import { SITE_KNOWLEDGE_DOCS, WORKSPACE_ROUTES } from "./siteKnowledge.js";
import {
  isAnyAiProviderConfigured,
  generateStructuredJson,
  streamText,
  redactPersonalInformation,
} from "./provider.js";

const VALID_ROUTE_SET = new Set(WORKSPACE_ROUTES);

const suggestedActionSchema = z.object({
  label: z.string().trim().min(2).max(50),
  path: z.string().trim().refine((p) => VALID_ROUTE_SET.has(p), {
    message: "Action path must be a valid workspace route.",
  }),
});

export const chatResponseSchema = z.object({
  reply: z.string().trim().min(10).max(2000),
  suggestedActions: z.array(suggestedActionSchema).max(4).default([]),
  nextRecommendedStep: z.string().trim().min(5).max(300),
  usedRagChunks: z.array(z.string()).max(6).default([]),
});

// ─── 1. UID/Email-Scoped Live Progress Snapshot ───────────────────────────────

export const buildUserProgressSnapshot = async (email) => {
  const normalizedEmail = String(email || "").toLowerCase().trim();
  if (!normalizedEmail) {
    return {
      hasProfile: false,
      targetRole: "Not set",
      hasResume: false,
      readinessScore: null,
      topMissingSkills: [],
      roadmapMilestonesDone: 0,
      roadmapMilestonesTotal: 0,
      latestInterviewScore: null,
      latestInterviewStatus: null,
      latestAtsBefore: null,
      latestAtsAfter: null,
      jobApplicationsCount: 0,
      dsaSolvedCount: 0,
      nextAction: { label: "Complete Profile", path: "/profile", reason: "Set your target role and current skills first." },
    };
  }

  const [
    profile,
    latestAnalysis,
    latestRoadmap,
    latestInterview,
    latestAts,
    jobApplicationsCount,
    dsaProgress,
  ] = await Promise.all([
    CandidateProfile.findOne({ email: normalizedEmail })
      .select("targetRole yearsOfExperience skills resume.extractedText")
      .lean(),
    SkillGapAnalysis.findOne({ candidateEmail: normalizedEmail })
      .sort({ createdAt: -1 })
      .select("targetRole summary.matchScore skillEvaluations")
      .lean(),
    LearningRoadmap.findOne({ candidateEmail: normalizedEmail })
      .sort({ createdAt: -1 })
      .select("milestones")
      .lean(),
    InterviewSession.findOne({ candidateEmail: normalizedEmail })
      .sort({ createdAt: -1 })
      .select("overallScore status targetRole seniority")
      .lean(),
    TailoredResume.findOne({ candidateEmail: normalizedEmail })
      .sort({ createdAt: -1 })
      .select("baselineScore tailoredScore scoreDelta targetRole")
      .lean(),
    JobApplication.countDocuments({ candidateEmail: normalizedEmail }),
    DsaProgress.findOne({ candidateEmail: normalizedEmail })
      .select("solvedCount revisitCount currentStreakDays")
      .lean(),
  ]);

  const hasProfile = Boolean(profile);
  const hasResume = Boolean(
    profile?.resume?.extractedText && profile.resume.extractedText.trim().length > 20
  );
  const readinessScore = latestAnalysis?.summary?.matchScore ?? null;

  const topMissingSkills = (latestAnalysis?.skillEvaluations || [])
    .filter((s) => s.gapPriority === "HIGH" || s.gapPriority === "MEDIUM")
    .slice(0, 4)
    .map((s) => s.skill);

  const milestones = latestRoadmap?.milestones || [];
  const roadmapMilestonesDone = milestones.filter((m) => m.status === "completed").length;
  const roadmapMilestonesTotal = milestones.length;

  const latestInterviewScore = latestInterview?.overallScore ?? null;
  const latestAtsBefore = latestAts?.baselineScore?.overallScore ?? null;
  const latestAtsAfter = latestAts?.tailoredScore?.overallScore ?? null;
  const dsaSolvedCount = dsaProgress?.solvedCount ?? 0;

  // Build UID-scoped, PII-redacted personal RAG documents from the user's own Resume,
  // Skill Gap Analysis, and Learning Roadmap so questions like "What should I study
  // before my interview?" retrieve their actual gaps and resume evidence.
  const personalRagDocs = [];
  if (hasResume) {
    const safeResumeText = redactPersonalInformation(
      profile.resume.extractedText.trim().slice(0, 3000)
    );
    if (safeResumeText) {
      personalRagDocs.push({
        id: "personal-resume",
        source: "personal:resume",
        text: `Your Uploaded Resume (${latestAnalysis?.targetRole || profile?.targetRole || "Target Role"}):\n${safeResumeText}`,
        metadata: { route: "/resume", label: "View Uploaded Resume", personal: true },
      });
    }
  }

  if (latestAnalysis) {
    const missingList = (latestAnalysis.skillEvaluations || [])
      .filter((s) => s.gapPriority === "HIGH" || s.gapPriority === "MEDIUM")
      .map((s) => `${s.skill} (${s.gapPriority})`)
      .slice(0, 12);
    const partialList = (latestAnalysis.skillEvaluations || [])
      .filter((s) => s.status === "PARTIAL" || s.gapPriority === "LOW")
      .map((s) => s.skill)
      .slice(0, 8);
    personalRagDocs.push({
      id: "personal-skill-gap",
      source: "personal:skill-gap",
      text: `Your Skill Gap Analysis for ${latestAnalysis.targetRole || profile?.targetRole || "Target Role"}: Readiness Match Score is ${readinessScore ?? 0}%. Priority Missing Skills: ${missingList.join(", ") || "None"}. Partial/Developing Skills: ${partialList.join(", ") || "None"}.`,
      metadata: { route: "/analysis", label: "Open Skill Gap Analysis", personal: true },
    });
  }

  if (milestones.length > 0) {
    const pendingMilestones = milestones
      .filter((m) => m.status !== "completed")
      .slice(0, 6)
      .map((m) => `Week ${m.week ?? "?"}: ${m.title} (${(m.skills || []).slice(0, 4).join(", ")})`);
    const completedMilestones = milestones
      .filter((m) => m.status === "completed")
      .slice(0, 4)
      .map((m) => m.title);
    personalRagDocs.push({
      id: "personal-roadmap",
      source: "personal:roadmap",
      text: `Your Learning Roadmap (${roadmapMilestonesDone}/${roadmapMilestonesTotal} completed). Upcoming study milestones: ${pendingMilestones.join(" | ") || "All milestones completed!"}. Completed milestones: ${completedMilestones.join(", ") || "None yet"}.`,
      metadata: { route: "/roadmap", label: "Open Learning Roadmap", personal: true },
    });
  }

  let nextAction = {
    label: "Complete Profile",
    path: "/profile",
    reason: "Start by adding your target pivot role and current skills.",
  };

  if (hasProfile && !hasResume) {
    nextAction = {
      label: "Upload Resume",
      path: "/resume",
      reason: "Upload your resume so Skill Gap Analysis and ATS Optimizer can use real evidence.",
    };
  } else if (hasResume && readinessScore === null) {
    nextAction = {
      label: "Run Skill Gap Analysis",
      path: "/analysis",
      reason: "Measure your baseline readiness score and high-priority missing skills.",
    };
  } else if (roadmapMilestonesTotal === 0) {
    nextAction = {
      label: "Generate Learning Roadmap",
      path: "/roadmap",
      reason: "Turn your skill gaps into a week-by-week milestone and Proof-of-Work plan.",
    };
  } else if (latestAtsAfter === null) {
    nextAction = {
      label: "Optimize Resume (ATS)",
      path: "/ats",
      reason: "Run the 2-step keyword-approval ATS audit and export a clean PDF/DOCX.",
    };
  } else if (latestInterviewScore === null) {
    nextAction = {
      label: "Start Mock Interview",
      path: "/interviews",
      reason: "Rehearse multi-stack questions tailored to your target role and seniority.",
    };
  } else if (jobApplicationsCount === 0) {
    nextAction = {
      label: "Track Applications",
      path: "/tracker",
      reason: "Log target roles in Job Tracker to manage outreach and interview stages.",
    };
  } else {
    nextAction = {
      label: "Review Proof Analytics",
      path: "/analytics",
      reason: "Check your Before/After readiness and ATS score lift, then keep practicing DSA.",
    };
  }

  return {
    hasProfile,
    targetRole: latestAnalysis?.targetRole || profile?.targetRole || "Not set",
    hasResume,
    readinessScore,
    topMissingSkills,
    roadmapMilestonesDone,
    roadmapMilestonesTotal,
    latestInterviewScore,
    latestInterviewStatus: latestInterview?.status || null,
    latestAtsBefore,
    latestAtsAfter,
    jobApplicationsCount,
    dsaSolvedCount,
    nextAction,
    personalRagDocs,
  };
};

/**
 * Resolves UID-scoped, PII-redacted personal RAG documents from either a test
 * override or the authenticated user's snapshot.
 */
const resolvePersonalRagDocs = (snapshot, personalDocsOverride = null) => {
  const sourceDocs = Array.isArray(personalDocsOverride)
    ? personalDocsOverride
    : Array.isArray(snapshot?.personalRagDocs)
    ? snapshot.personalRagDocs
    : [];

  return sourceDocs
    .filter((doc) => doc && typeof doc.text === "string" && doc.text.trim().length > 0)
    .map((doc, idx) => ({
      id: doc.id || `personal-${idx}`,
      source: doc.source || `personal:doc-${idx}`,
      text: redactPersonalInformation(doc.text.trim().slice(0, 3000)),
      metadata: { ...(doc.metadata || {}), personal: true },
    }));
};

// ─── 2. Deterministic Smart Fallback ──────────────────────────────────────────

const buildDeterministicReply = ({ message, snapshot, topChunks }) => {
  const lower = message.toLowerCase();
  const primaryChunk = topChunks[0];
  const uniqueActions = [];
  const seenPaths = new Set();

  const pushAction = (label, path) => {
    if (!path || !VALID_ROUTE_SET.has(path) || seenPaths.has(path)) return;
    seenPaths.add(path);
    uniqueActions.push({ label: label.slice(0, 50), path });
  };

  if (/what should i do next|next step|where should i start|guide me/.test(lower)) {
    const statusParts = [
      `Target Role: ${snapshot.targetRole}`,
      snapshot.hasResume ? "Resume: Uploaded" : "Resume: Not uploaded yet",
      snapshot.readinessScore !== null ? `Readiness: ${snapshot.readinessScore}%` : null,
      snapshot.latestAtsAfter !== null
        ? `ATS Score: ${snapshot.latestAtsBefore ?? "?"} → ${snapshot.latestAtsAfter}`
        : null,
      snapshot.roadmapMilestonesTotal > 0
        ? `Roadmap: ${snapshot.roadmapMilestonesDone}/${snapshot.roadmapMilestonesTotal} milestones done`
        : null,
      snapshot.latestInterviewScore !== null
        ? `Latest Mock Interview: ${snapshot.latestInterviewScore}/100`
        : null,
      `DSA Solved: ${snapshot.dsaSolvedCount}`,
      `Tracked Jobs: ${snapshot.jobApplicationsCount}`,
    ].filter(Boolean);

    pushAction(snapshot.nextAction.label, snapshot.nextAction.path);
    pushAction("Open Dashboard", "/dashboard");
    pushAction("View Proof Analytics", "/analytics");

    return {
      reply: `Based on your live workspace (${statusParts.join(" · ")}), your best next move is **${snapshot.nextAction.label}** (${snapshot.nextAction.path}). ${snapshot.nextAction.reason}`,
      suggestedActions: uniqueActions.slice(0, 4),
      nextRecommendedStep: `${snapshot.nextAction.label}: ${snapshot.nextAction.reason}`,
      usedRagChunks: topChunks.map((c) => c.source || c.id),
      mode: "deterministic-rag",
      isAiGenerated: false,
    };
  }

  if (/readiness|score.*low|why.*score/.test(lower)) {
    const missingText =
      snapshot.topMissingSkills.length > 0
        ? ` Your top missing/priority skills right now are: ${snapshot.topMissingSkills.join(", ")}.`
        : "";
    const scoreText =
      snapshot.readinessScore !== null
        ? `Your latest Skill Gap readiness score is **${snapshot.readinessScore}%**.`
        : "You haven't run a Skill Gap Analysis yet.";

    pushAction("Run Skill Gap Analysis", "/analysis");
    pushAction("View Learning Roadmap", "/roadmap");
    pushAction("Open ATS Optimizer", "/ats");

    return {
      reply: `${scoreText}${missingText} To raise your score honestly: complete high-priority Roadmap milestones with Proof-of-Work links, practice relevant DSA/technical questions, and use the 2-step ATS Optimizer to highlight genuine skills you already know.`,
      suggestedActions: uniqueActions.slice(0, 4),
      nextRecommendedStep: `${snapshot.nextAction.label}: ${snapshot.nextAction.reason}`,
      usedRagChunks: topChunks.map((c) => c.source || c.id),
      mode: "deterministic-rag",
      isAiGenerated: false,
    };
  }

  // Answer directly from top retrieved site knowledge chunks.
  for (const chunk of topChunks) {
    const route = chunk.metadata?.route || chunk.source;
    const label = chunk.metadata?.label || `Go to ${route}`;
    pushAction(label, route);
  }
  pushAction(snapshot.nextAction.label, snapshot.nextAction.path);

  const summary = primaryChunk
    ? primaryChunk.text
    : "Career Pivot Coach guides you from Profile and Resume Upload through Skill Gap Analysis, Roadmap, 250 DSA questions, Multi-Stack Mock Interviews, ATS Resume Optimization, and Job Tracking.";

  return {
    reply: `${summary}\n\nNext recommended step for your account: **${snapshot.nextAction.label}** (${snapshot.nextAction.path}) — ${snapshot.nextAction.reason}`,
    suggestedActions: uniqueActions.slice(0, 4),
    nextRecommendedStep: `${snapshot.nextAction.label}: ${snapshot.nextAction.reason}`,
    usedRagChunks: topChunks.map((c) => c.source || c.id),
    mode: "deterministic-rag",
    isAiGenerated: false,
  };
};

// ─── 3. Main Assistant Entry Point ────────────────────────────────────────────

/**
 * Answers a user's question about any feature, route, workflow, or their own progress.
 */
export const answerSiteQuestion = async ({
  email,
  message,
  history = [],
  consentToAiProcessing = false,
  currentRoute = "",
  snapshotOverride = null,
  personalDocsOverride = null,
  useEmbeddings = true,
}) => {
  const cleanMessage = String(message || "").trim();

  // 1. Load strictly UID/email-scoped snapshot (or synthetic override for unit tests)
  const snapshot = snapshotOverride || (await buildUserProgressSnapshot(email));
  const personalDocs = resolvePersonalRagDocs(snapshot, personalDocsOverride);

  // 2. Hybrid RAG retrieval (Dense Embeddings/TF-IDF + BM25 fused via RRF)
  //    over both Site Knowledge Docs AND the user's own Resume/Gap/Roadmap chunks.
  const ragResult = await retrieveRelevantContext({
    query: cleanMessage,
    documents: [...SITE_KNOWLEDGE_DOCS, ...personalDocs],
    chunkSize: 900,
    overlap: 60,
    topK: 4,
    useEmbeddings: consentToAiProcessing && useEmbeddings,
  });

  const topChunks = ragResult?.results || [];

  // 3. Call Phase 1 fast-tier AI provider when consented & configured
  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const safeMessage = redactPersonalInformation(cleanMessage);
    const safeHistory = (history || [])
      .slice(-8)
      .map((turn) => `${turn.role === "assistant" ? "Assistant" : "User"}: ${redactPersonalInformation(String(turn.content || "").slice(0, 400))}`)
      .join("\n");

    const ragContext = topChunks
      .map((c, idx) => `[Doc ${idx + 1} | ${c.source}]: ${c.text}`)
      .join("\n\n");

    const compactUserContext = JSON.stringify({
      targetRole: snapshot.targetRole,
      hasResume: snapshot.hasResume,
      readinessScore: snapshot.readinessScore,
      topMissingSkills: snapshot.topMissingSkills,
      roadmapProgress: `${snapshot.roadmapMilestonesDone}/${snapshot.roadmapMilestonesTotal}`,
      latestInterviewScore: snapshot.latestInterviewScore,
      latestAtsScore:
        snapshot.latestAtsAfter !== null
          ? `${snapshot.latestAtsBefore ?? "?"} -> ${snapshot.latestAtsAfter}`
          : null,
      dsaSolvedCount: snapshot.dsaSolvedCount,
      jobApplicationsCount: snapshot.jobApplicationsCount,
      recommendedNextStep: snapshot.nextAction,
    });

    const systemInstruction = `You are the Career Pivot Coach Site Assistant.
Answer clearly, concisely, and accurately using ONLY the provided site documentation and the logged-in user's own progress snapshot.
Never fabricate features, fake metrics, or URLs. Valid in-app action paths are ONLY: ${WORKSPACE_ROUTES.join(", ")}.
Return strictly valid JSON.`;

    const userPrompt = `CURRENT USER PAGE: ${currentRoute || "/dashboard"}

SITE DOCUMENTATION (RAG):
${ragContext}

LOGGED-IN USER SNAPSHOT (anonymized, no PII):
${compactUserContext}

RECENT CONVERSATION:
${safeHistory || "(none)"}

USER QUESTION:
${safeMessage}

Return JSON:
{
  "reply": "Clear helpful answer in 2-5 sentences referencing exact user scores/routes when helpful",
  "suggestedActions": [{ "label": "Short button label", "path": "/valid-route" }],
  "nextRecommendedStep": "1 concise sentence guiding the user's next action",
  "usedRagChunks": [${topChunks.map((c) => `"${c.source}"`).join(", ")}]
}`;

    const aiRes = await generateStructuredJson({
      task: "site_assistant",
      tier: "fast",
      systemInstruction,
      userPrompt,
      schema: chatResponseSchema,
      temperature: 0.3,
    });

    if (aiRes?.data) {
      return {
        ...aiRes.data,
        mode: `ai-rag:${aiRes.provider}:${aiRes.model}`,
        ragMode: ragResult.mode,
        isAiGenerated: true,
      };
    }
  }

  // 4. Deterministic site-RAG + live user snapshot fallback
  const fallback = buildDeterministicReply({
    message: cleanMessage,
    snapshot,
    topChunks,
  });

  return {
    ...fallback,
    ragMode: ragResult.mode,
  };
};

// ─── 4. Real-Time Streaming Site Assistant (Phase A1) ─────────────────────────

/**
 * Streams a site-aware RAG answer over SSE callbacks (`onEvent`):
 *  - `meta`: { suggestedActions, nextRecommendedStep, usedRagChunks, ragMode }
 *  - `token`: { text }
 *  - `done`: { reply, suggestedActions, nextRecommendedStep, usedRagChunks, mode, ragMode, isAiGenerated }
 */
export const streamSiteQuestion = async ({
  email,
  message,
  history = [],
  consentToAiProcessing = false,
  currentRoute = "",
  snapshotOverride = null,
  personalDocsOverride = null,
  useEmbeddings = true,
  signal = null,
  onEvent,
}) => {
  const cleanMessage = String(message || "").trim();

  // 1. Load UID-scoped snapshot first, then run Hybrid RAG across site + personal docs
  const snapshot = snapshotOverride
    ? snapshotOverride
    : await buildUserProgressSnapshot(email);
  const personalDocs = resolvePersonalRagDocs(snapshot, personalDocsOverride);

  const ragResult = await retrieveRelevantContext({
    query: cleanMessage,
    documents: [...SITE_KNOWLEDGE_DOCS, ...personalDocs],
    chunkSize: 900,
    overlap: 60,
    topK: 4,
    useEmbeddings: consentToAiProcessing && useEmbeddings,
  });

  const topChunks = ragResult?.results || [];
  const deterministic = buildDeterministicReply({
    message: cleanMessage,
    snapshot,
    topChunks,
  });

  // Emit metadata upfront so navigation pills & next step appear immediately
  onEvent?.("meta", {
    suggestedActions: deterministic.suggestedActions,
    nextRecommendedStep: deterministic.nextRecommendedStep,
    usedRagChunks: deterministic.usedRagChunks,
    ragMode: ragResult.mode,
  });

  // 2. Stream live tokens from configured Cloud AI provider when consented
  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const safeMessage = redactPersonalInformation(cleanMessage);
    const safeHistory = (history || [])
      .slice(-8)
      .map(
        (turn) =>
          `${turn.role === "assistant" ? "Assistant" : "User"}: ${redactPersonalInformation(
            String(turn.content || "").slice(0, 400)
          )}`
      )
      .join("\n");

    const ragContext = topChunks
      .map((c, idx) => `[Doc ${idx + 1} | ${c.source}]: ${c.text}`)
      .join("\n\n");

    const compactUserContext = JSON.stringify({
      targetRole: snapshot.targetRole,
      hasResume: snapshot.hasResume,
      readinessScore: snapshot.readinessScore,
      topMissingSkills: snapshot.topMissingSkills,
      roadmapProgress: `${snapshot.roadmapMilestonesDone}/${snapshot.roadmapMilestonesTotal}`,
      latestInterviewScore: snapshot.latestInterviewScore,
      latestAtsScore:
        snapshot.latestAtsAfter !== null
          ? `${snapshot.latestAtsBefore ?? "?"} -> ${snapshot.latestAtsAfter}`
          : null,
      dsaSolvedCount: snapshot.dsaSolvedCount,
      jobApplicationsCount: snapshot.jobApplicationsCount,
      recommendedNextStep: snapshot.nextAction,
    });

    const systemInstruction = `You are the Career Pivot Coach Site Assistant.
Answer clearly, concisely, and accurately in 2–5 plain/markdown sentences using ONLY the provided site documentation and the user's own progress snapshot.
Never fabricate features, metrics, or external URLs. Do NOT output JSON — reply directly as helpful prose.`;

    const userPrompt = `CURRENT USER PAGE: ${currentRoute || "/dashboard"}

SITE DOCUMENTATION (RAG):
${ragContext}

LOGGED-IN USER SNAPSHOT (anonymized, no PII):
${compactUserContext}

RECENT CONVERSATION:
${safeHistory || "(none)"}

USER QUESTION:
${safeMessage}`;

    const streamRes = await streamText({
      task: "site_assistant",
      tier: "fast",
      systemInstruction,
      userPrompt,
      temperature: 0.3,
      signal,
      onToken: (tokenText) => {
        if (!signal?.aborted) {
          onEvent?.("token", { text: tokenText });
        }
      },
    });

    if (streamRes?.text && !signal?.aborted) {
      const finalPayload = {
        reply: streamRes.text.trim(),
        suggestedActions: deterministic.suggestedActions,
        nextRecommendedStep: deterministic.nextRecommendedStep,
        usedRagChunks: deterministic.usedRagChunks,
        mode: `ai-stream:${streamRes.provider}:${streamRes.model}`,
        ragMode: ragResult.mode,
        isAiGenerated: true,
      };
      onEvent?.("done", finalPayload);
      return finalPayload;
    }
  }

  // 3. Deterministic RAG fallback (chunks smoothly so UI renders identically offline)
  const words = deterministic.reply.split(/(\s+)/);
  for (let i = 0; i < words.length; i += 6) {
    if (signal?.aborted) break;
    const chunk = words.slice(i, i + 6).join("");
    if (chunk) onEvent?.("token", { text: chunk });
  }

  const finalPayload = {
    ...deterministic,
    ragMode: ragResult.mode,
    isAiGenerated: false,
  };
  onEvent?.("done", finalPayload);
  return finalPayload;
};
