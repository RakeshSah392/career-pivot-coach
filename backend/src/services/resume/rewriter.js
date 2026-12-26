/**
 * rewriter.js — Enterprise 2-Step ATS Audit & Selective Resume Optimizer (v3)
 *
 * Step 1: `auditResumeForJd`
 *   - Uses `ragEngine.js` (Gemini embeddings + cosine similarity, TF-IDF fallback)
 *     + `atsScorer.js` + optional `provider.js` (tier: `heavy`).
 *   - Returns baseline score breakdown, categorized `missingKeywords` (with why
 *     each matters so the user approves ONLY skills they genuinely know),
 *     `formattingWarnings`, and separate `metricSuggestions`.
 *
 * Step 2: `optimizeResumeForJd`
 *   - Accepts explicit `approvedKeywords: string[]`.
 *   - Locks untouched sections verbatim: Contact, Education, Certifications,
 *     Job Titles/Employers/Dates, and Headings never get rewritten.
 *   - Weaves ONLY `approvedKeywords` naturally into Summary, Skills, and
 *     relevant Experience bullets.
 *   - NEVER injects `[X%]` or any bracketed placeholders into `tailoredText`
 *     or exported PDF/DOCX files. Metric prompts live purely in `metricSuggestions`.
 */

import { z } from "zod";
import { parseJobDescription } from "../ai/jobParser.js";
import {
  extractStructuredResume,
  renderStructuredResumeText,
} from "./structureExtractor.js";
import { scoreResumeForAts } from "./atsScorer.js";
import { retrieveRelevantContext } from "../ai/ragEngine.js";
import {
  isAnyAiProviderConfigured,
  generateStructuredJson,
  redactPersonalInformation,
} from "../ai/provider.js";

// ─── Action-Verb & Clean Casing Helpers ───────────────────────────────────────

const WEAK_OPENER_MAP = [
  [/^responsible for\s+(?:developing|building)\s+/i, "Developed "],
  [/^responsible for\s+(?:maintaining|managing)\s+/i, "Maintained "],
  [/^responsible for\s+(?:testing|qa)\s+/i, "Tested "],
  [/^responsible for\s+(?:designing|architecting)\s+/i, "Designed "],
  [/^responsible for\s+/i, "Owned "],
  [/^helped\s+(?:to\s+)?build\s+/i, "Built "],
  [/^helped\s+(?:to\s+)?develop\s+/i, "Developed "],
  [/^helped\s+(?:to\s+)?improve\s+/i, "Improved "],
  [/^helped\s+(?:with\s+)?/i, "Contributed to "],
  [/^worked on\s+/i, "Engineered "],
  [/^assisted in\s+/i, "Supported "],
  [/^involved in\s+/i, "Delivered "],
  [/^was tasked with\s+/i, "Executed "],
  [/^did\s+/i, "Executed "],
  [/^made\s+/i, "Built "],
];

const QUANT_CHECK =
  /(?:\b\d+(?:\.\d+)?%|\$\s*\d+|\b\d+(?:,\d{3})+\+?|\b\d+\s*(?:ms|s|sec|min|hrs?|days?|weeks?|x|×|users?|requests?|rps|tests?|services?|pods?)\b)/i;

// Known acronyms whose casing must never be mangled when normalizing sentences.
const ACRONYM_MAP = [
  [/\b[sS]?[mM][eE][rR][nN]\b/g, "MERN"],
  [/\b[mM][eE][aA][nN]\b/g, "MEAN"],
  [/\b[rR][eE][sS][tT]\s+[aA][pP][iI][sS]\b/g, "REST APIs"],
  [/\b[rR][eE][sS][tT]\s+[aA][pP][iI]\b/g, "REST API"],
  [/\b[cC][iI]\/[cC][dD]\b/g, "CI/CD"],
  [/\b[aA][wW][sS]\b/g, "AWS"],
  [/\b[sS][qQ][lL]\b/g, "SQL"],
  [/\b[gG][rR][aA][pP][hH][qQ][lL]\b/g, "GraphQL"],
  [/\b[nN][oO][dD][eE]\.?[jJ][sS]\b/g, "Node.js"],
  [/\b[tT][yY][pP][eE][sS][cC][rR][iI][pP][tT]\b/g, "TypeScript"],
  [/\b[jJ][aA][vV][aA][sS][cC][rR][iI][pP][tT]\b/g, "JavaScript"],
];

/**
 * Strips stray bracketed metric placeholders (e.g. `[X%]`) and fixes broken
 * prefix/acronym casing (e.g. `"SMern stack developer"` -> `"MERN stack developer"`).
 */
export const sanitizeCleanText = (input = "") => {
  let text = String(input || "")
    .replace(/,?\s*improving\s*\[[^\]]*\]\.?/gi, ".")
    .replace(/\(\s*\[[^\]]*\]\s*\)/g, "")
    .replace(/\[(?:X%|N\s+users?|X\s*(?:ms|min|hours?|days?)|your\s+metric|metric|amount)[^\]]*\]/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/\.{2,}/g, ".")
    .trim();

  for (const [regex, replacement] of ACRONYM_MAP) {
    text = text.replace(regex, replacement);
  }

  // Safely capitalize first alphabetic character only if it's lowercase
  // (never turn "iOS" into "IOS" or "e2e" into broken double-caps like "SMern").
  if (text.length > 0 && /^[a-z]/.test(text) && !/^(?:iOS|iPadOS|macOS|npm|gRPC)\b/.test(text)) {
    text = text[0].toUpperCase() + text.slice(1);
  }

  return text;
};

const categorizeKeyword = (keyword = "", parsedJob = {}) => {
  const lower = keyword.toLowerCase();
  const isReq = (parsedJob.requiredSkills || []).some((s) => s.toLowerCase() === lower);
  const isPref = (parsedJob.preferredSkills || []).some((s) => s.toLowerCase() === lower);

  if (/\b(docker|kubernetes|aws|gcp|azure|terraform|helm|ci\/cd|jenkins|linux|prometheus|grafana)\b/.test(lower)) {
    return { category: "Cloud & DevOps", importance: isReq ? "required" : isPref ? "preferred" : "role_term" };
  }
  if (/\b(react|next\.js|vue|angular|typescript|javascript|html|css|tailwind|redux|zustand|vite|a11y|accessibility)\b/.test(lower)) {
    return { category: "Frontend", importance: isReq ? "required" : isPref ? "preferred" : "role_term" };
  }
  if (/\b(playwright|selenium|cypress|appium|api testing|k6|jmeter|qa|sdet|test|jest)\b/.test(lower)) {
    return { category: "QA & Testing", importance: isReq ? "required" : isPref ? "preferred" : "role_term" };
  }
  if (/\b(ai|agent|rag|vector|langchain|langgraph|prompt|eval|pytorch|tensorflow|llm|ml)\b/.test(lower)) {
    return { category: "AI & Data", importance: isReq ? "required" : isPref ? "preferred" : "role_term" };
  }
  if (/\b(sql|postgres|postgresql|mysql|mongodb|redis|kafka|database|etl|airflow|spark)\b/.test(lower)) {
    return { category: "Databases & Data", importance: isReq ? "required" : isPref ? "preferred" : "role_term" };
  }
  return {
    category: "Core Engineering",
    importance: isReq ? "required" : isPref ? "preferred" : "role_term",
  };
};

const buildMetricSuggestions = (structured = {}) => {
  const suggestions = [];
  for (const sectionKey of ["experience", "projects"]) {
    for (const entry of structured[sectionKey] || []) {
      for (const bullet of entry.bullets || []) {
        if (bullet.length >= 18 && !QUANT_CHECK.test(bullet)) {
          suggestions.push(
            `${entry.heading || sectionKey}: Add a real number (e.g., latency %, test count, user volume, or time saved) to "${bullet.slice(0, 72)}${bullet.length > 72 ? "…" : ""}"`
          );
        }
      }
    }
  }
  return suggestions.slice(0, 10);
};

const buildScoreBreakdown = (scoreSnap) => ({
  overallScore: scoreSnap.overallScore,
  keywordMatch: scoreSnap.factors?.exactKeywords ?? 0,
  semanticRelevance: scoreSnap.factors?.semanticCoverage ?? 0,
  impactMetrics: scoreSnap.factors?.impactQuantification ?? 0,
  formattingCompliance: scoreSnap.factors?.formattingParseability ?? 0,
  matchedKeywords: scoreSnap.matchedKeywords || [],
  missingKeywords: scoreSnap.missingKeywords || [],
  quantifiedBulletCount: scoreSnap.quantifiedBulletCount ?? 0,
  totalBulletCount: scoreSnap.totalBulletCount ?? 0,
  warnings: scoreSnap.warnings || [],
  checks: scoreSnap.checks || [],
});

const strengthenBulletClean = (bullet = "") => {
  let updated = bullet.trim();
  const reasons = [];

  for (const [regex, replacement] of WEAK_OPENER_MAP) {
    if (regex.test(updated)) {
      updated = updated.replace(regex, replacement);
      reasons.push("Upgraded weak opener to strong action verb");
      break;
    }
  }

  updated = sanitizeCleanText(updated);
  return {
    after: updated,
    reason: reasons.join("; ") || "Preserved original bullet",
    changed: updated !== bullet.trim(),
  };
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const containsKeyword = (text = "", kw = "") => {
  if (!kw) return false;
  const k = kw.toLowerCase();
  if (k.includes("+") || k.includes("#") || k.includes(".")) {
    return text.toLowerCase().includes(k);
  }
  return new RegExp(`\\b${escapeRegex(k)}\\b`, "i").test(text);
};

// ─── Surgical Off-Topic Skill Pruning (Skills Line Only) ─────────────────────

// Core general engineering fundamentals kept across technical roles.
const CORE_TECH_FOUNDATIONS = new Set([
  "git", "github", "gitlab", "linux", "bash", "shell", "sql", "json", "xml",
  "http", "https", "rest", "rest api", "rest apis", "api", "apis", "agile",
  "scrum", "kanban", "jira", "ci/cd", "testing", "unit testing", "debugging",
  "problem solving", "communication", "data structures", "algorithms", "oop",
  "html", "css", "javascript", "typescript", "docker", "python", "node.js",
  "postgresql", "mysql", "mongodb", "redis", "aws", "cloud",
]);

// Domain clusters used strictly to identify skills totally unrelated to a target JD.
const DOMAIN_KEYWORDS = {
  engineering: [
    "javascript", "typescript", "node", "react", "next", "vue", "angular", "express",
    "nestjs", "python", "django", "fastapi", "flask", "java", "spring", "go", "golang",
    "rust", "c#", "dotnet", ".net", "c++", "graphql", "grpc", "rest", "html", "css",
    "tailwind", "redux", "zustand", "vite", "webpack", "sql", "postgres", "mysql",
    "mongodb", "redis", "kafka", "rabbitmq", "docker", "kubernetes", "k8s", "aws",
    "gcp", "azure", "terraform", "helm", "jenkins", "github actions", "ci/cd",
    "prometheus", "grafana", "opentelemetry", "microservices", "nginx", "linux",
    "playwright", "selenium", "cypress", "jest", "pytest", "junit", "postman", "k6",
    "jmeter", "qa", "sdet", "llm", "rag", "langchain", "langgraph", "pytorch",
    "tensorflow", "machine learning", "vector", "embedding", "openai", "gemini",
  ],
  design_media: [
    "photoshop", "illustrator", "indesign", "premiere", "after effects", "lightroom",
    "canva", "video editing", "graphic design", "motion graphics", "maya", "blender",
    "autocad", "solidworks", "coreldraw", "photography", "sketchup",
  ],
  business_ops: [
    "tally", "bookkeeping", "accounting", "payroll", "quickbooks", "taxation",
    "cold calling", "door to door", "telemarketing", "cash handling", "pos",
    "cashier", "retail", "store management", "inventory count", "hospitality",
    "bartending", "front desk", "receptionist", "data entry", "typing", "ms paint",
    "microsoft word", "powerpoint", "sap mm", "sap sd", "logistics", "driving",
  ],
  legacy_unrelated: [
    "cobol", "fortran", "vb6", "visual basic", "flash", "actionscript",
    "dreamweaver", "silverlight", "foxpro", "pascal", "lotus notes", "wordpress",
    "joomla", "drupal", "wix", "shopify liquid", "excel vba", "macro",
  ],
};

const matchesAnyTerm = (skillLower, terms = []) =>
  terms.some((term) => skillLower === term || skillLower.includes(term));

/**
 * Determines whether a skill listed in the candidate's Skills section is
 * totally unrelated to the target JD. Conservative by design: never removes
 * anything mentioned in the JD, core engineering foundations, or same-domain tech.
 */
const isTotallyUnrelatedSkill = (skill = "", { jdTextLower = "", targetRoleLower = "", jdIsTech = true } = {}) => {
  const s = skill.trim().toLowerCase();
  if (!s || s.length < 2) return false;

  // Always keep if explicitly mentioned in the JD or target role title
  if (containsKeyword(jdTextLower, s) || containsKeyword(targetRoleLower, s)) {
    return false;
  }

  // Always keep core engineering foundations when targeting a tech role
  if (jdIsTech && CORE_TECH_FOUNDATIONS.has(s)) {
    return false;
  }

  if (jdIsTech) {
    // Keep mainstream software/cloud/QA/data engineering skills
    if (matchesAnyTerm(s, DOMAIN_KEYWORDS.engineering)) {
      return false;
    }
    // Prune clearly off-domain non-engineering, design-media, or obsolete legacy skills
    if (
      matchesAnyTerm(s, DOMAIN_KEYWORDS.design_media) ||
      matchesAnyTerm(s, DOMAIN_KEYWORDS.business_ops) ||
      matchesAnyTerm(s, DOMAIN_KEYWORDS.legacy_unrelated)
    ) {
      return true;
    }
  } else if (matchesAnyTerm(s, DOMAIN_KEYWORDS.engineering) && !jdTextLower.includes(s)) {
    // For non-tech roles, prune tech-only tokens absent from the JD
    return true;
  }

  return false;
};

// ─── Zod v4 Schemas for Optional Heavy-Tier AI Enhancement ────────────────────

const auditAiSchema = z.object({
  keywordInsights: z
    .array(
      z.object({
        keyword: z.string().trim().min(1).max(60),
        whyItMatters: z.string().trim().min(5).max(200),
      })
    )
    .max(20)
    .default([]),
  metricSuggestions: z.array(z.string().trim().min(5).max(220)).max(6).default([]),
});

const aiTailorSchema = z.object({
  tailoredSummary: z.string().trim().min(20).max(700),
});

// ─── Step 1: Audit Resume & Find Missing Keywords ─────────────────────────────

/**
 * Audits the candidate's actual resume against the target JD using RAG chunk
 * retrieval + multi-factor ATS scoring + optional heavy-tier LLM insights.
 */
export const auditResumeForJd = async ({
  candidate,
  targetRole,
  company = "",
  jobDescription,
  consentToAiProcessing = false,
}) => {
  const baselineText = (candidate.resume?.extractedText || "").trim();
  if (!baselineText) {
    const err = new Error(
      "Candidate does not have an uploaded resume with extracted text. Upload a resume first."
    );
    err.statusCode = 400;
    throw err;
  }

  const candidateFallback = {
    fullName: candidate.fullName || "",
    email: candidate.email || "",
    currentTitle: candidate.currentTitle || "",
    skills: candidate.skills || [],
  };

  const structuredBaseline = extractStructuredResume(baselineText, candidateFallback);
  const parsedJob = parseJobDescription(targetRole, jobDescription);
  const scoreSnap = scoreResumeForAts({
    resumeText: baselineText,
    targetRole,
    jobDescription,
    candidateFallback,
  });

  // RAG semantic retrieval: find resume excerpts most relevant to the JD
  const ragRes = await retrieveRelevantContext({
    query: `${targetRole} ${jobDescription.slice(0, 1200)}`,
    documents: [{ id: "resume", source: "resume", text: baselineText }],
    chunkSize: 380,
    overlap: 60,
    topK: 4,
    useEmbeddings: Boolean(consentToAiProcessing),
  });

  // Build categorized missing keywords list for user approval checkboxes
  let missingKeywords = (scoreSnap.missingKeywords || []).map((kw) => {
    const meta = categorizeKeyword(kw, parsedJob);
    return {
      keyword: kw,
      category: meta.category,
      importance: meta.importance,
      whyItMatters:
        meta.importance === "required"
          ? `Listed as a core requirement for ${targetRole} in the job description.`
          : meta.importance === "preferred"
          ? `Preferred qualification that helps differentiate your application.`
          : `Role-specific terminology present in the target job title or duties.`,
    };
  });

  let metricSuggestions = buildMetricSuggestions(structuredBaseline);
  let engineMeta = {
    engine: "ats-audit-rag-v3",
    isAiGenerated: false,
    ragMode: ragRes.mode,
  };

  // Optional heavy-tier AI enrichment for sharper "why it matters" & metric tips
  if (consentToAiProcessing && isAnyAiProviderConfigured() && missingKeywords.length > 0) {
    const anonymized = redactPersonalInformation(baselineText, candidate.fullName || "");
    const aiRes = await generateStructuredJson({
      task: "ats_audit",
      tier: "heavy",
      systemInstruction: `You are a Principal Technical Recruiter auditing a resume against a JD.
Explain concisely why each missing keyword matters and suggest realistic metric opportunities.
NEVER invent fake numbers or claim the candidate knows missing skills. Output strictly valid JSON.`,
      userPrompt: `TARGET ROLE: ${targetRole}${company ? ` at ${company}` : ""}
MISSING KEYWORDS: ${missingKeywords.map((m) => m.keyword).join(", ")}
RELEVANT RESUME EXCERPTS:
${ragRes.results.map((r) => `- ${r.text}`).join("\n").slice(0, 2000)}
ANONYMIZED RESUME:
${anonymized.slice(0, 2500)}

Return JSON:
{
  "keywordInsights": [{ "keyword": "...", "whyItMatters": "1 concise sentence" }],
  "metricSuggestions": ["Actionable tip suggesting what real metric to add"]
}`,
      schema: auditAiSchema,
      temperature: 0.2,
    });

    if (aiRes?.data) {
      const insightMap = new Map(
        (aiRes.data.keywordInsights || []).map((k) => [k.keyword.toLowerCase(), k.whyItMatters])
      );
      missingKeywords = missingKeywords.map((item) => ({
        ...item,
        whyItMatters: insightMap.get(item.keyword.toLowerCase()) || item.whyItMatters,
      }));
      if (aiRes.data.metricSuggestions?.length > 0) {
        metricSuggestions = [...new Set([...aiRes.data.metricSuggestions, ...metricSuggestions])].slice(0, 10);
      }
      engineMeta = {
        engine: `${aiRes.provider}:${aiRes.model}`,
        isAiGenerated: true,
        ragMode: ragRes.mode,
      };
    }
  }

  return {
    targetRole,
    targetCompany: company,
    baselineScore: {
      ...scoreSnap,
      breakdown: buildScoreBreakdown(scoreSnap),
    },
    missingKeywords,
    matchedKeywords: scoreSnap.matchedKeywords || [],
    formattingWarnings: scoreSnap.warnings || [],
    metricSuggestions,
    topRelevantChunks: ragRes.results.map((r) => ({ text: r.text, score: r.score })),
    ragMode: ragRes.mode,
    metadata: engineMeta,
  };
};

// ─── Step 2: Selective Keyword Tailoring (Locked Sections, Zero [X%]) ────────

/**
 * Rewrites ONLY Summary, Skills, and selected Experience bullets using verified
 * content + explicit user-approved keywords.
 * Locks Contact, Education, Certifications, Headings, Job Titles, Employers, and Dates.
 */
export const optimizeResumeForJd = async ({
  candidate,
  targetRole,
  company = "",
  jobDescription,
  approvedKeywords = [],
  autoRefine = false,
  pruneIrrelevantSkills = false,
  consentToAiProcessing = false,
}) => {
  const baselineText = (candidate.resume?.extractedText || "").trim();
  if (!baselineText) {
    const err = new Error(
      "Candidate does not have an uploaded resume with extracted text. Upload a resume first."
    );
    err.statusCode = 400;
    throw err;
  }

  const candidateFallback = {
    fullName: candidate.fullName || "",
    email: candidate.email || "",
    currentTitle: candidate.currentTitle || "",
    skills: candidate.skills || [],
  };

  // 1. Parse baseline & score baseline
  const structuredBaseline = extractStructuredResume(baselineText, candidateFallback);
  const baselineScore = scoreResumeForAts({
    resumeText: baselineText,
    targetRole,
    jobDescription,
    candidateFallback,
  });

  // 2. Determine allowed keywords:
  //    - Manual 2-step mode (`autoRefine: false`): ONLY verified skills UNION `approvedKeywords`.
  //    - 1-click Auto-Refine mode (`autoRefine: true`): verified skills UNION `approvedKeywords`
  //      UNION all missing JD keywords detected by the ATS scorer to align directly to the JD.
  const parsedJob = parseJobDescription(targetRole, jobDescription);
  const baselineLower = baselineText.toLowerCase();
  const declaredLower = new Set((candidate.skills || []).map((s) => s.toLowerCase()));
  const jdSkills = [...new Set([...parsedJob.requiredSkills, ...parsedJob.preferredSkills])];
  const jdTextLower = `${targetRole} ${jobDescription}`.toLowerCase();
  const targetRoleLower = String(targetRole || "").toLowerCase();
  const jdIsTech =
    matchesAnyTerm(jdTextLower, DOMAIN_KEYWORDS.engineering) ||
    /\b(engineer|developer|architect|devops|sre|qa|sdet|data|backend|frontend|full[\s-]?stack|cloud|platform|software)\b/i.test(
      targetRoleLower
    );

  const verifiedJdSkills = jdSkills.filter((skill) => {
    const s = skill.toLowerCase();
    return baselineLower.includes(s) || declaredLower.has(s);
  });

  const NON_SKILL_ROLE_WORDS = new Set([
    "senior", "junior", "mid", "mid-level", "lead", "staff", "principal",
    "associate", "intern", "engineer", "developer", "architect", "manager",
    "specialist", "analyst", "consultant", "designer", "head", "director",
    "vp", "fullstack", "full-stack", "frontend", "backend", "platform",
    "software", "web", "app", "application", "cloud", "systems", "system",
    "remote", "hybrid", "onsite", "technical", "product", "solutions",
  ]);

  const baselineMissing = (baselineScore.missingKeywords || [])
    .map((k) => sanitizeCleanText(k))
    .filter((k) => Boolean(k) && !NON_SKILL_ROLE_WORDS.has(k.toLowerCase()));

  const cleanApproved = [
    ...new Set(
      [
        ...(approvedKeywords || []),
        ...(autoRefine ? baselineMissing : []),
      ]
        .map((k) => sanitizeCleanText(k))
        .filter(Boolean)
    ),
  ];

  // Track which keywords are genuinely NEW additions absent from the original resume text
  const addedKeywords = cleanApproved.filter((kw) => !containsKeyword(baselineText, kw));

  const allowedKeywords = [...new Set([...verifiedJdSkills, ...cleanApproved])];
  const allowedLowerSet = new Set(allowedKeywords.map((k) => k.toLowerCase()));

  // Any JD skill that is NEITHER verified NOR added remains excluded
  const unverifiedJdSkills = jdSkills.filter((skill) => !allowedLowerSet.has(skill.toLowerCase()));

  // Deep clone baseline; Contact, Education, Certifications, Headings & Dates stay LOCKED verbatim.
  const structuredTailored = JSON.parse(JSON.stringify(structuredBaseline));
  const diffs = [];

  // 3. Surgically prune totally unrelated skills (ONLY when enabled, Skills line only)
  const originalSkillsClean = (structuredBaseline.skills || [])
    .map((s) => sanitizeCleanText(s))
    .filter(Boolean);
  const keptOriginalSkills = [];
  const removedSkills = [];

  for (const skill of originalSkillsClean) {
    if (
      pruneIrrelevantSkills &&
      isTotallyUnrelatedSkill(skill, { jdTextLower, targetRoleLower, jdIsTech })
    ) {
      removedSkills.push(skill);
    } else {
      keptOriginalSkills.push(skill);
    }
  }

  // Reorder Skills section: JD-matched & newly added keywords first (zero duplicates)
  const skillPool = [...allowedKeywords, ...keptOriginalSkills];
  const seenSkills = new Set();
  const prioritizedSkills = [];
  for (const s of skillPool) {
    const key = s.toLowerCase();
    if (!seenSkills.has(key)) {
      seenSkills.add(key);
      prioritizedSkills.push(s);
    }
  }
  if (prioritizedSkills.length > 0 || removedSkills.length > 0) {
    structuredTailored.skills = prioritizedSkills;
    const beforeSkillsStr = (structuredBaseline.skills || []).join(", ");
    const afterSkillsStr = prioritizedSkills.join(", ");
    if (afterSkillsStr !== beforeSkillsStr) {
      const reasonParts = [];
      if (addedKeywords.length > 0) {
        reasonParts.push(`Added missing JD keywords: ${addedKeywords.join(", ")}`);
      }
      if (removedSkills.length > 0) {
        reasonParts.push(`Removed unrelated skills: ${removedSkills.join(", ")}`);
      }
      diffs.push({
        section: "Skills",
        label: pruneIrrelevantSkills
          ? "JD-Aligned Skill Refinement"
          : "Verified & Approved Skill Ordering",
        before: beforeSkillsStr || "(No dedicated SKILLS section detected)",
        after: afterSkillsStr,
        reason:
          reasonParts.join(" · ") ||
          "Surfaced verified JD-matching skills first in a standard SKILLS section.",
        hasPlaceholder: false,
      });
    }
  }

  // 4. Tailor Summary cleanly — ZERO `[X%]` placeholders!
  const summarySkills = allowedKeywords.slice(0, 6);
  const years = candidate.yearsOfExperience || 0;
  const cleanCurrentTitle = sanitizeCleanText(candidate.currentTitle || "Software Engineer");
  const cleanTargetRole = sanitizeCleanText(targetRole);
  const fallbackSummary = sanitizeCleanText(
    [
      `${cleanCurrentTitle}${years ? ` with ${years}+ years of experience` : ""} targeting ${cleanTargetRole}${company ? ` at ${company}` : ""}.`,
      summarySkills.length > 0
        ? `Hands-on experience across ${summarySkills.join(", ")}.`
        : "Focused on building reliable, maintainable, and well-tested production systems.",
      "Committed to clean architecture, measurable delivery, and continuous improvement.",
    ].join(" ")
  );

  structuredTailored.summary = fallbackSummary;
  let engineMeta = {
    engine: autoRefine ? "enterprise-ats-auto-refiner-v3" : "enterprise-ats-optimizer-v3",
    isAiGenerated: false,
    transparencyNotice: autoRefine
      ? `Auto-refined for "${cleanTargetRole}" (${addedKeywords.length} keyword(s) added${removedSkills.length > 0 ? `, ${removedSkills.length} off-topic skill(s) removed` : ""}). Contact, Education, Dates & Experience structure preserved; zero placeholders inserted.`
      : "Tailored strictly from verified resume content and user-approved keywords. Untouched sections locked verbatim; zero placeholders inserted.",
  };

  // Optional heavy-tier AI summary polish (strict anti-fabrication & no-placeholder guards)
  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const anonymized = redactPersonalInformation(baselineText, candidate.fullName || "");
    const aiRes = await generateStructuredJson({
      task: "ats_rewrite",
      tier: "heavy",
      systemInstruction: `You are an Enterprise ATS Resume Editor.
STRICT RULES:
- NEVER invent employers, degrees, dates, metrics, or unapproved skills.
- DO NOT mention these unapproved JD skills: ${unverifiedJdSkills.join(", ") || "None"}.
- You MAY naturally include these verified/approved keywords: ${allowedKeywords.join(", ") || "None"}.
- NEVER insert bracketed placeholders like [X%], [N users], or [metric]. Write clean, ready-to-export prose.
Output strictly valid JSON.`,
      userPrompt: `TARGET ROLE: ${cleanTargetRole}
ANONYMIZED RESUME:
${anonymized.slice(0, 3500)}

Return JSON: { "tailoredSummary": "2-3 polished sentences ready for export with zero placeholders" }`,
      schema: aiTailorSchema,
      temperature: 0.2,
    });

    if (aiRes?.data?.tailoredSummary) {
      const candidateSummary = sanitizeCleanText(aiRes.data.tailoredSummary);
      const sumLower = candidateSummary.toLowerCase();
      const hallucinated = unverifiedJdSkills.filter((s) =>
        containsKeyword(sumLower, s)
      );
      if (hallucinated.length === 0 && !/\[[^\]]+\]/.test(candidateSummary)) {
        structuredTailored.summary = candidateSummary;
        engineMeta = {
          engine: `${aiRes.provider}:${aiRes.model} + anti-fabrication-guard`,
          isAiGenerated: true,
          transparencyNotice: `Tailored with ${aiRes.provider} (${aiRes.model})${aiRes.cached ? " [cached]" : ""}. Locked Contact/Education/Headings; verified zero unapproved skills or placeholders.`,
        };
      }
    }
  }

  diffs.push({
    section: "Summary",
    label: "Tailored Professional Summary",
    before: structuredBaseline.summary || "(No summary section in original resume)",
    after: structuredTailored.summary,
    reason: `Aligned phrasing to "${cleanTargetRole}" using only verified and approved keywords.`,
    hasPlaceholder: false,
  });

  // 5. Experience bullets: strong action verbs + weave approved keywords cleanly
  //    (Project entries, headings, job titles, employers, dates, education & contact stay untouched!)
  const remainingApprovedToWeave = cleanApproved.filter(
    (kw) => !containsKeyword(structuredTailored.summary, kw)
  );

  for (const entry of structuredTailored.experience || []) {
    entry.bullets = (entry.bullets || []).map((origBullet, bIdx) => {
      const res = strengthenBulletClean(origBullet);
      let finalBullet = res.after;
      let reason = res.reason;

      // Gently weave at most 1 approved keyword into the first matching experience bullet
      // if it isn't already present in the bullet text.
      if (bIdx === 0 && remainingApprovedToWeave.length > 0) {
        const kw = remainingApprovedToWeave[0];
        if (!containsKeyword(finalBullet, kw)) {
          const cleanEnd = finalBullet.replace(/[.;,]+$/, "");
          finalBullet = `${cleanEnd}, applying ${kw}.`;
          reason =
            res.changed
              ? `${res.reason}; naturally wove approved keyword "${kw}"`
              : `Naturally wove approved keyword "${kw}"`;
          remainingApprovedToWeave.shift();
        }
      }

      if (finalBullet !== origBullet.trim()) {
        diffs.push({
          section: "Experience",
          label: entry.heading || "Experience Bullet",
          before: origBullet,
          after: finalBullet,
          reason,
          hasPlaceholder: false,
        });
      }
      return finalBullet;
    });
  }

  // Keep locked sections guaranteed byte-for-byte identical to baseline
  structuredTailored.contact = structuredBaseline.contact;
  structuredTailored.education = structuredBaseline.education;
  structuredTailored.certifications = structuredBaseline.certifications;
  structuredTailored.projects = structuredBaseline.projects;

  // 6. Compute separate metric suggestions (NEVER inserted into resume text!)
  const metricSuggestions = buildMetricSuggestions(structuredTailored);

  // 7. Render clean single-column ATS-safe text & re-score
  const tailoredText = renderStructuredResumeText(structuredTailored);
  const tailoredScore = scoreResumeForAts({
    resumeText: tailoredText,
    targetRole,
    jobDescription,
    candidateFallback,
  });

  return {
    candidateId: candidate._id,
    candidateEmail: candidate.email,
    targetRole,
    targetCompany: company,
    jobDescriptionRaw: jobDescription,
    baselineText,
    tailoredText,
    structuredBaseline,
    structuredTailored,
    baselineScore,
    tailoredScore,
    scoreDelta: tailoredScore.overallScore - baselineScore.overallScore,
    diffs,
    approvedKeywords: cleanApproved,
    addedKeywords,
    removedSkills,
    metricSuggestions,
    placeholdersToFill: [], // Zero placeholders ever inserted into resume text in v3
    unverifiedJdSkills,
    ragMode: consentToAiProcessing ? "gemini-embeddings" : "tfidf-fallback",
    metadata: engineMeta,
  };
};
