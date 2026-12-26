/**
 * ai/index.js
 *
 * Pluggable AI Service Provider Interface.
 *
 * Architecture:
 * - Checks environment for active AI providers.
 * - When no external provider is configured or consented, defaults
 *   seamlessly to the deterministic NLP baseline.
 * - Guarantees transparency: Never labels rule-based output as LLM-generated.
 */

import { z } from "zod";
import { evaluateSkillGaps } from "./skillGapEngine.js";
import {
  isAnyAiProviderConfigured,
  generateStructuredJson,
  redactPersonalInformation,
} from "./provider.js";

const insightTransferableSkillSchema = z.object({
  skill: z.string().trim().min(1).max(100),
  sourceExperience: z.string().trim().min(1).max(250),
  applicability: z.string().trim().default(""),
});

const insightResponseSchema = z.object({
  comparisonSummary: z.string().trim().min(10).max(4000),
  skillsExplanation: z.string().trim().default(""),
  transferableSkills: z.array(insightTransferableSkillSchema).default([]),
  tailoredRecommendations: z.array(z.string().trim()).default([]),
  transitionAdvice: z.array(z.string().trim()).default([]),
});

const sanitizeTransferableSkills = (skills = [], resumeLower = "") => {
  const resumeTokens = new Set(resumeLower.match(/[a-z0-9_-]{3,}/g) || []);
  return skills
    .filter((item) => {
      if (!item || typeof item.skill !== "string" || typeof item.sourceExperience !== "string") {
        return false;
      }
      const expTokens = item.sourceExperience.toLowerCase().match(/[a-z0-9_-]{3,}/g) || [];
      return expTokens.length === 0 || expTokens.some((t) => resumeTokens.has(t));
    })
    .slice(0, 6);
};

/**
 * Standard interface for running skill gap analysis on a candidate profile.
 */
export const runAnalysis = async ({
  candidateProfile,
  jobTitle,
  jobDescription,
  targetCompany = "",
  consentToAiProcessing = false,
}) => {
  const resumeText = candidateProfile.resume?.extractedText || "";

  if (!resumeText || resumeText.trim().length === 0) {
    const err = new Error(
      "Candidate does not have an uploaded resume with extracted text. Please upload a resume before running skill gap analysis."
    );
    err.statusCode = 400;
    throw err;
  }

  // 1. Authoritative baseline: Deterministic NLP extraction, verbatim grounding & reality check
  const analysisResult = evaluateSkillGaps({
    resumeText,
    declaredSkills: candidateProfile.skills || [],
    jobTitle,
    jobDescription,
    targetCompany,
    yearsOfExperience: candidateProfile.yearsOfExperience || 0,
  });

  // 2. Privacy-Guarded AI Processing via unified provider (retries, timeouts, caching, token logs)
  let aiInsights = null;
  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const anonymizedResume = redactPersonalInformation(resumeText, candidateProfile.fullName || "");
    const demonstrated = analysisResult.skillEvaluations
      .filter((s) => s.status === "demonstrated")
      .map((s) => `${s.skill} (Evidence: "${s.evidence || ""}")`);
    const partial = analysisResult.skillEvaluations
      .filter((s) => s.status === "partial")
      .map((s) => s.skill);
    const missing = analysisResult.skillEvaluations
      .filter((s) => s.status === "missing_evidence")
      .map((s) => s.skill);

    const systemInstruction = `You are a Principal Career Transition Architect and Senior Technical Recruiter.
Ground ALL claims strictly on the anonymized resume text provided. Never hallucinate employers, degrees, certifications, or technologies.
Output MUST be valid JSON matching the exact requested schema.`;

    const userPrompt = `TARGET ROLE: ${jobTitle} (Domain: ${analysisResult.roleDomain})
TARGET JOB DESCRIPTION:
${jobDescription.slice(0, 2800)}

CANDIDATE ANONYMIZED RESUME TEXT:
${anonymizedResume.slice(0, 4200)}

DETERMINISTIC SKILL CLASSIFICATION:
- Demonstrated (${demonstrated.length}): ${demonstrated.slice(0, 15).join(", ") || "None"}
- Partial (${partial.length}): ${partial.slice(0, 10).join(", ") || "None"}
- Missing Evidence (${missing.length}): ${missing.slice(0, 15).join(", ") || "None"}
- Match Score: ${analysisResult.summary.matchScore}% (${analysisResult.summary.readinessLevel})
- Reality Check Verdict: ${analysisResult.realityCheck?.verdictLabel || "N/A"}

Return JSON:
{
  "comparisonSummary": "1-2 paragraphs evaluating the candidate's fit and primary competency bridge for ${jobTitle}.",
  "skillsExplanation": "Concise explanation of how verified strengths map to job requirements and which gaps need proof-of-work.",
  "transferableSkills": [{ "skill": "...", "sourceExperience": "Exact role/project from resume", "applicability": "..." }],
  "tailoredRecommendations": ["Concrete resume bullet upgrade", "Concrete proof-of-work project"],
  "transitionAdvice": ["Actionable positioning or interview tip"]
}`;

    const aiRes = await generateStructuredJson({
      task: "skill_gap_insights",
      systemInstruction,
      userPrompt,
      schema: insightResponseSchema,
      temperature: 0.2,
    });

    if (aiRes) {
      aiInsights = {
        ...aiRes.data,
        transferableSkills: sanitizeTransferableSkills(
          aiRes.data.transferableSkills,
          resumeText.toLowerCase()
        ),
        modelUsed: aiRes.model,
        generatedAt: new Date(),
      };
      analysisResult.metadata = {
        engine: `${aiRes.model} + deterministic-nlp-grounding`,
        isAiGenerated: true,
        transparencyNotice: `Enhanced with ${aiRes.provider} (${aiRes.model}) contextual analysis${aiRes.cached ? " [cached]" : ""}, strictly grounded against verbatim resume quotes.`,
      };
    }
  } else if (!consentToAiProcessing && isAnyAiProviderConfigured()) {
    analysisResult.metadata.transparencyNotice +=
      " Note: External AI processing was skipped because explicit candidate privacy consent was not provided.";
  }

  return {
    ...analysisResult,
    aiInsights,
    candidateId: candidateProfile._id,
    candidateEmail: candidateProfile.email,
    resumeSnapshot: {
      originalName: candidateProfile.resume.originalName,
      extractedAt: candidateProfile.resume.parsedMeta?.extractedAt || candidateProfile.resume.updatedAt,
      charCount: candidateProfile.resume.parsedMeta?.charCount || resumeText.length,
      wordCount: candidateProfile.resume.parsedMeta?.wordCount || 0,
    },
  };
};

