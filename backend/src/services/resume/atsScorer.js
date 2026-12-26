/**
 * atsScorer.js
 *
 * Multi-Factor ATS Scorer (0–100):
 *  - Exact JD Keyword Match       (35%)
 *  - Semantic / Phrase Coverage   (25%)
 *  - Impact & Quantification      (20%)
 *  - Formatting & Parseability    (20%)
 */

import { parseJobDescription } from "../ai/jobParser.js";
import { SKILL_TAXONOMY } from "../ai/skillTaxonomy.js";
import { extractStructuredResume } from "./structureExtractor.js";
import { parseResumeSectionsVerbatim, extractContactMeta } from "./sectionParser.js";
import { buildLineFixes } from "./lineFixAdvisor.js";
import { resolveRoleBenchmark } from "./roleBenchmarks.js";
import {
  evaluateWeightedKeywords,
  evaluateKeywordPlacement,
  checkJobTitleMatch,
  checkExperienceYears,
  checkWritingQuality,
  getHrVerdict,
  evaluateKnockoutRules,
} from "./hrChecks.js";

const TAXONOMY_BY_NAME = new Map(
  SKILL_TAXONOMY.map((entry) => [entry.name.toLowerCase(), entry.patterns || []])
);

const TITLE_NOISE_WORDS = new Set([
  "senior", "junior", "mid", "mid-level", "lead", "staff", "principal",
  "associate", "intern", "trainee", "entry", "level", "developer", "engineer",
  "engineering", "software", "platform", "stack", "full", "fullstack", "full-stack",
]);

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "will", "have",
  "been", "were", "they", "them", "their", "what", "when", "where", "which",
  "about", "into", "over", "under", "more", "some", "such", "than", "then",
  "also", "very", "just", "able", "must", "should", "would", "could", "years",
  "year", "experience", "working", "work", "team", "teams", "role", "strong",
  "plus", "good", "great", "including", "using", "across", "within", "build",
  "building", "help", "make", "need", "needs", "like", "know", "skills", "skill",
  "requirements", "preferred", "responsibilities", "qualifications", "company",
  "candidate", "engineer", "engineering", "developer", "development", "software",
  "manage", "handle", "achieve", "daily", "ensure", "drive", "lead", "support",
  "create", "maintain", "deliver", "provide", "senior", "junior", "staff",
]);

const ACTION_VERBS = new Set([
  "architected", "automated", "built", "configured", "created", "cut", "delivered",
  "deployed", "designed", "developed", "diagnosed", "drove", "eliminated", "engineered",
  "established", "expanded", "implemented", "improved", "increased", "integrated",
  "launched", "led", "maintained", "migrated", "optimized", "orchestrated", "reduced",
  "refactored", "resolved", "scaled", "shipped", "simplified", "standardized", "streamlined",
  "tested", "validated", "wrote", "mentored", "collaborated", "accelerated",
]);

const QUANTIFICATION_REGEX =
  /(?:\b\d+(?:\.\d+)?%|\$\s*\d+|\b\d+(?:,\d{3})+\+?|\b\d+\s*(?:ms|s|sec|seconds?|min|minutes?|hrs?|hours?|days?|weeks?|x|×|users?|requests?|rps|qps|k|m|gb|mb|tb|endpoints?|tests?|specs?|pipelines?|services?|pods?|nodes?|bugs?|defects?)\b)/i;

const PLACEHOLDER_REGEX = /\[(?:X%|N\s+users?|X\s*(?:ms|min|hours?|days?)|your\s+metric|metric|amount)[^\]]*\]/i;

const tokenizeMeaningful = (text = "") => {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s/-]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[./-]+|[./-]+$/g, ""))
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w) && !/^\d+$/.test(w));
  return [...new Set(words)];
};

const extractExactJdTerms = (parsedJob, jobTitle = "", jobDescription = "") => {
  const seenLower = new Set();
  const terms = [];
  const addTerm = (raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seenLower.has(key) || STOPWORDS.has(key)) return;
    seenLower.add(key);
    terms.push(clean);
  };

  for (const s of parsedJob.requiredSkills || []) addTerm(s);
  for (const s of parsedJob.preferredSkills || []) addTerm(s);

  // Add role domain keywords (skip generic seniority/title adjectives like "senior", "stack")
  for (const w of tokenizeMeaningful(jobTitle)) {
    if (w.length >= 4 && !TITLE_NOISE_WORDS.has(w)) addTerm(w);
  }

  // Fallback high-signal tokens if taxonomy returned very few
  if (terms.length < 4) {
    for (const w of tokenizeMeaningful(jobDescription).slice(0, 12)) {
      addTerm(w);
    }
  }

  return terms;
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const matchesTerm = (textLower, term) => {
  const t = term.toLowerCase().trim();
  if (!t) return false;

  // 1. Check real SKILL_TAXONOMY synonym regex patterns first (e.g. Jest/Playwright -> Testing & QA)
  const taxonomyPatterns = TAXONOMY_BY_NAME.get(t);
  if (taxonomyPatterns && taxonomyPatterns.length > 0) {
    if (taxonomyPatterns.some((rx) => rx.test(textLower))) return true;
  }

  // 2. Fallback: compound label variants & word-boundary literal match
  const variants = t
    .split(/[/()]+/)
    .map((v) => v.trim())
    .filter((v) => v.length >= 2);
  const all = [t, ...variants];

  return all.some((v) => {
    if (v.includes("+") || v.includes("#") || v.includes(".")) {
      return textLower.includes(v);
    }
    return new RegExp(`\\b${escapeRegex(v)}\\b`, "i").test(textLower);
  });
};

/**
 * Computes a transparent, multi-factor ATS score for a resume against a JD.
 *
 * @param {object} params
 * @param {string} params.resumeText
 * @param {string} params.targetRole
 * @param {string} params.jobDescription
 * @param {object} [params.candidateFallback={}]
 * @returns {object} Score snapshot matching AtsScoreSnapshotSchema
 */
export const scoreResumeForAts = ({
  resumeText = "",
  targetRole = "",
  jobDescription = "",
  candidateFallback = {},
}) => {
  const cleanText = resumeText.trim();
  const textLower = cleanText.toLowerCase();
  const parsedJob = parseJobDescription(targetRole || "Software Engineer", jobDescription);
  const structured = extractStructuredResume(cleanText, candidateFallback);

  // ── 1. Exact JD Keyword Match (35%) ─────────────────────────────────────────
  const jdTerms = extractExactJdTerms(parsedJob, targetRole, jobDescription);
  const matchedKeywords = [];
  const missingKeywords = [];

  for (const term of jdTerms) {
    if (matchesTerm(textLower, term)) {
      matchedKeywords.push(term);
    } else {
      missingKeywords.push(term);
    }
  }

  const exactKeywords =
    jdTerms.length > 0
      ? Math.round((matchedKeywords.length / jdTerms.length) * 100)
      : 50;

  // ── 2. Semantic / Responsibility Coverage (25%) ─────────────────────────────
  const jdTokens = tokenizeMeaningful(
    `${targetRole} ${(parsedJob.responsibilities || []).join(" ")} ${jobDescription.slice(0, 2000)}`
  );
  const resumeTokenSet = new Set(tokenizeMeaningful(cleanText));
  const overlapCount = jdTokens.filter((t) => resumeTokenSet.has(t)).length;
  const semanticCoverage =
    jdTokens.length > 0
      ? Math.min(100, Math.round((overlapCount / Math.min(jdTokens.length, 30)) * 100))
      : 50;

  // ── 3. Impact & Quantification Audit (20%) ──────────────────────────────────
  const allBullets = [
    ...structured.experience.flatMap((e) => e.bullets || []),
    ...structured.projects.flatMap((p) => p.bullets || []),
  ].filter(Boolean);

  const totalBulletCount = allBullets.length;
  // Note: unfilled [X%] placeholders do NOT count as real quantified metrics!
  const quantifiedBulletCount = allBullets.filter(
    (b) => QUANTIFICATION_REGEX.test(b) && !PLACEHOLDER_REGEX.test(b)
  ).length;
  const strongVerbCount = allBullets.filter((b) => {
    const firstWord = (b.split(/\s+/)[0] || "").toLowerCase().replace(/[^a-z]/g, "");
    return ACTION_VERBS.has(firstWord);
  }).length;
  const placeholderCount = allBullets.filter((b) => PLACEHOLDER_REGEX.test(b)).length;

  let impactQuantification = 30;
  if (totalBulletCount > 0) {
    const quantRatio = quantifiedBulletCount / totalBulletCount;
    const verbRatio = strongVerbCount / totalBulletCount;
    impactQuantification = Math.min(
      100,
      Math.round(quantRatio * 60 + verbRatio * 35 + Math.min(totalBulletCount, 6) * 2)
    );
  }

  // ── 4. Formatting & Parseability Audit (20%) ────────────────────────────────
  const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
  const hasContactEmail = Boolean(structured.contact?.email);
  const hasContactPhone = Boolean(structured.contact?.phone);
  const hasSummary = Boolean(structured.summary && structured.summary.length >= 25);
  const hasSkillsSection = /\b(?:skills|technical skills|core competencies|tech stack)\b/i.test(cleanText);
  const hasExpSection = /\b(?:experience|work experience|employment|projects)\b/i.test(cleanText);
  const hasEduSection = /\b(?:education|academic)\b/i.test(cleanText);
  const hasBadChars = /[\u2580-\u259F\u25A0-\u25FF\u2600-\u26FF]/.test(cleanText);
  const goodLength = wordCount >= 120 && wordCount <= 950;
  const targetRoleAligned =
    targetRole &&
    tokenizeMeaningful(targetRole).some((t) => textLower.includes(t));

  const checks = [
    {
      label: "Contact email present",
      passed: hasContactEmail,
      detail: hasContactEmail ? structured.contact.email : "Add a clear email address at the top.",
    },
    {
      label: "Phone number present",
      passed: hasContactPhone,
      detail: hasContactPhone ? "Detected" : "Optional but helpful for recruiter callbacks.",
    },
    {
      label: "Target-aligned Summary section",
      passed: hasSummary && targetRoleAligned,
      detail: hasSummary
        ? targetRoleAligned
          ? "Summary aligns with target role terms."
          : "Summary exists but doesn't mention target role terms."
        : "Add a 2–3 line Summary tailored to the target role.",
    },
    {
      label: "Standard Skills section header",
      passed: hasSkillsSection,
      detail: hasSkillsSection ? "Detected" : "Use a standard header like 'SKILLS' for ATS parsers.",
    },
    {
      label: "Experience / Projects section header",
      passed: hasExpSection,
      detail: hasExpSection ? "Detected" : "Use 'EXPERIENCE' or 'PROJECTS' headers.",
    },
    {
      label: "Education section header",
      passed: hasEduSection,
      detail: hasEduSection ? "Detected" : "Include 'EDUCATION' if applicable.",
    },
    {
      label: "ATS-safe length (120–950 words)",
      passed: goodLength,
      detail: `${wordCount} words`,
    },
    {
      label: "No decorative Unicode block/icon chars",
      passed: !hasBadChars,
      detail: hasBadChars ? "Remove box/symbol graphics that break ATS extraction." : "Clean text.",
    },
  ];

  const passedChecks = checks.filter((c) => c.passed).length;
  const formattingParseability = Math.round((passedChecks / checks.length) * 100);

  // ── Overall Weighted Score ──────────────────────────────────────────────────
  const overallScore = Math.round(
    exactKeywords * 0.35 +
      semanticCoverage * 0.25 +
      impactQuantification * 0.2 +
      formattingParseability * 0.2
  );

  const warnings = [];
  if (missingKeywords.length > 0) {
    warnings.push(`Missing ${missingKeywords.length} JD keyword(s): ${missingKeywords.slice(0, 6).join(", ")}`);
  }
  if (totalBulletCount > 0 && quantifiedBulletCount === 0) {
    warnings.push("No quantified metrics detected in bullets (numbers, %, ms, $, users).");
  }
  if (placeholderCount > 0) {
    warnings.push(`${placeholderCount} bullet(s) contain unfilled [X%] placeholders — replace with real numbers before exporting.`);
  }
  if (!hasSkillsSection) {
    warnings.push("Missing a standard 'SKILLS' header — ATS parsers weight skill lists heavily.");
  }
  if (hasBadChars) {
    warnings.push("Decorative Unicode characters found — strip icons/boxes for clean ATS parsing.");
  }

  return {
    overallScore,
    factors: {
      exactKeywords,
      semanticCoverage,
      impactQuantification,
      formattingParseability,
    },
    matchedKeywords,
    missingKeywords,
    quantifiedBulletCount,
    totalBulletCount,
    warnings,
    checks,
  };
};

const gradeFromScore = (score) => {
  if (score >= 85) return "Strong Match";
  if (score >= 70) return "Competitive";
  if (score >= 50) return "Needs Keyword Work";
  return "Weak ATS Alignment";
};

/**
 * Deterministic, auditable ATS Score Checker used by both:
 *  - Section-Wise Resume Advisor (`/ats`)
 *  - Standalone ATS Score Checker (`/ats-checker`)
 *
 * ZERO randomness: identical resume + identical JD always yields the exact same score.
 * Explicitly switches between:
 *  - `jd-matched`     (when JD text >= 25 chars is provided)
 *  - `standalone-ats` (when checking resume health without a JD — no fake keyword score!)
 */
export const evaluateResumeAts = ({
  resumeText = "",
  targetRole = "",
  jobDescription = "",
  layoutAudit = null,
}) => {
  const cleanText = String(resumeText || "").trim();
  const textLower = cleanText.toLowerCase();
  const hasJd = String(jobDescription || "").trim().length >= 25;

  const sections = parseResumeSectionsVerbatim(cleanText);
  const contact = extractContactMeta(cleanText, sections);
  const sectionTypes = new Set(sections.map((s) => s.canonicalType));
  const sectionInventory = sections.map((s) => s.heading);

  // Extract bullets strictly from real experience / internship / project sections
  const bulletLines = sections
    .filter((s) => ["experience", "internships", "projects", "achievements"].includes(s.canonicalType))
    .flatMap((s) =>
      s.lines.map((raw) => ({ section: s.heading, raw }))
    )
    .filter(({ raw }) => /^\s*(?:[-*•·▪◦–—]|\d+[.)])\s+/.test(raw) || (raw.length >= 40 && !/\b(?:19|20)\d{2}\b/.test(raw.slice(0, 12))))
    .map(({ section, raw }) => ({
      section,
      text: raw.replace(/^\s*(?:[-*•·▪◦–—]|\d+[.)])\s+/, "").trim(),
    }))
    .filter((b) => b.text.length > 0);

  const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
  const bulletCount = bulletLines.length;
  const placeholderCount = (cleanText.match(new RegExp(PLACEHOLDER_REGEX.source, "gi")) || []).length;
  const quantifiedBullets = bulletLines.filter(
    (b) => QUANTIFICATION_REGEX.test(b.text) && !PLACEHOLDER_REGEX.test(b.text)
  );
  const unquantifiedBullets = bulletLines.filter(
    (b) => !QUANTIFICATION_REGEX.test(b.text) && !PLACEHOLDER_REGEX.test(b.text)
  );
  const strongVerbBullets = bulletLines.filter((b) => {
    const firstWord = (b.text.split(/\s+/)[0] || "").toLowerCase().replace(/[^a-z]/g, "");
    return ACTION_VERBS.has(firstWord);
  });
  const weakVerbBullets = bulletLines.filter((b) => {
    const firstWord = (b.text.split(/\s+/)[0] || "").toLowerCase().replace(/[^a-z]/g, "");
    return !ACTION_VERBS.has(firstWord);
  });
  const quantifiedBulletCount = quantifiedBullets.length;
  const strongVerbCount = strongVerbBullets.length;

  // Deterministic Impact & Quantification (0–100)
  const impactQuantification =
    bulletCount > 0
      ? Math.min(
          100,
          Math.round(
            (quantifiedBulletCount / bulletCount) * 55 +
              (strongVerbCount / bulletCount) * 35 +
              Math.min(bulletCount, 5) * 2
          )
        )
      : 20;

  // Deterministic Formatting & Parseability checks (0–100)
  const hasContactEmail = Boolean(contact.email);
  const hasContactPhone = Boolean(contact.phone);
  const hasProfileLink = Boolean(contact.linkedin || contact.github);
  const hasSummary = sectionTypes.has("summary");
  const hasSkillsSection = sectionTypes.has("skills");
  const hasExpSection = sectionTypes.has("experience") || sectionTypes.has("internships") || sectionTypes.has("projects");
  const hasEduSection = sectionTypes.has("education");
  const hasBadChars = /[\u2580-\u259F\u25A0-\u25FF\u2600-\u26FF]/.test(cleanText);
  const goodLength = wordCount >= 120 && wordCount <= 1050;
  const noPlaceholders = placeholderCount === 0;

  const checks = [
    {
      label: "Contact email detected",
      passed: hasContactEmail,
      detail: hasContactEmail ? contact.email : "Add a clear email address at the top.",
    },
    {
      label: "Phone number detected",
      passed: hasContactPhone,
      detail: hasContactPhone ? contact.phone : "Add a phone number for recruiter callbacks.",
    },
    {
      label: "LinkedIn or GitHub URL present",
      passed: hasProfileLink,
      detail: hasProfileLink
        ? [contact.linkedin, contact.github].filter(Boolean).join(" | ")
        : "Include LinkedIn or GitHub for technical proof.",
    },
    {
      label: "Summary / Objective section present",
      passed: hasSummary,
      detail: hasSummary ? "Detected" : "Add a concise 2–3 line Summary or Objective.",
    },
    {
      label: "Skills / Tech Stack section present",
      passed: hasSkillsSection,
      detail: hasSkillsSection ? "Detected" : "Use a standard header like 'SKILLS' or 'TECHNICAL SKILLS'.",
    },
    {
      label: "Experience, Internships, or Projects section",
      passed: hasExpSection,
      detail: hasExpSection ? "Detected" : "Use 'EXPERIENCE', 'INTERNSHIPS', or 'PROJECTS' headers.",
    },
    {
      label: "Education section present",
      passed: hasEduSection,
      detail: hasEduSection ? "Detected" : "Add an 'EDUCATION' section.",
    },
    {
      label: "ATS-safe length (120–1050 words)",
      passed: goodLength,
      detail: `${wordCount} words`,
    },
    {
      label: "Zero unfilled [X%] placeholders",
      passed: noPlaceholders,
      detail: noPlaceholders ? "Clean text" : `${placeholderCount} placeholder(s) found — remove or replace.`,
    },
    {
      label: "No decorative Unicode block/icon chars",
      passed: !hasBadChars,
      detail: hasBadChars ? "Remove box/symbol graphics that break ATS parsers." : "Clean ATS-safe text.",
    },
  ];

  const formattingParseability = Math.round(
    (checks.filter((c) => c.passed).length / checks.length) * 100
  );

  // Core section completeness (used in standalone mode)
  const coreSectionsPresent = [hasSummary, hasSkillsSection, hasExpSection, hasEduSection].filter(Boolean).length;
  const sectionCompleteness = Math.round((coreSectionsPresent / 4) * 100);

  // Content quality (length + clean text + links + zero placeholders)
  const contentQuality = Math.round(
    ([goodLength, noPlaceholders, !hasBadChars, hasProfileLink, bulletCount >= 3].filter(Boolean).length / 5) * 100
  );

  const warnings = [];
  if (placeholderCount > 0) {
    warnings.push(`${placeholderCount} unfilled placeholder(s) detected (e.g. [X%]).`);
  }
  if (!hasSkillsSection) {
    warnings.push("Missing a clearly labeled 'SKILLS' section.");
  }
  if (bulletCount > 0 && quantifiedBulletCount === 0) {
    warnings.push("No quantified metrics detected in bullets (numbers, %, ms, $, users).");
  }
  if (!goodLength) {
    warnings.push(wordCount < 120 ? `Resume looks very short (${wordCount} words).` : `Resume is quite long (${wordCount} words); aim for concise 1–2 pages.`);
  }
  if (hasBadChars) {
    warnings.push("Decorative Unicode characters found — strip icons/boxes for clean ATS parsing.");
  }

  // ── Unified Pro HR-Grade Scoring (Strict JD Mode OR Auto Role-Benchmark Mode) ──
  let benchmark = null;
  let requiredTerms = [];
  let preferredTerms = [];
  let semanticSourceText = "";
  let effectiveRole = String(targetRole || "").trim();

  if (hasJd) {
    const parsedJob = parseJobDescription(effectiveRole || "Software Engineer", jobDescription);
    requiredTerms = [...(parsedJob.requiredSkills || [])];
    preferredTerms = [...(parsedJob.preferredSkills || [])];

    // If taxonomy returned very few terms (e.g. non-tech Retail Manager JD), fall back cleanly to extracted JD terms
    if (requiredTerms.length + preferredTerms.length < 3) {
      requiredTerms = extractExactJdTerms(parsedJob, effectiveRole, jobDescription);
      preferredTerms = [];
    } else {
      // Include domain words from job title as preferred if not already covered
      for (const w of tokenizeMeaningful(effectiveRole)) {
        if (
          w.length >= 4 &&
          !TITLE_NOISE_WORDS.has(w) &&
          !requiredTerms.some((t) => t.toLowerCase() === w) &&
          !preferredTerms.some((t) => t.toLowerCase() === w)
        ) {
          preferredTerms.push(w);
        }
      }
    }
    semanticSourceText = `${effectiveRole} ${(parsedJob.responsibilities || []).join(" ")} ${jobDescription.slice(0, 2200)}`;
  } else {
    // NO JD provided -> automatically benchmark against the real hiring standard for the user's role!
    benchmark = resolveRoleBenchmark({ targetRole: effectiveRole, resumeText: cleanText });
    effectiveRole = effectiveRole || benchmark.label;
    requiredTerms = benchmark.required;
    preferredTerms = benchmark.preferred;
    semanticSourceText = `${benchmark.label} ${benchmark.responsibilities.join(" ")} ${benchmark.required.join(" ")} ${benchmark.preferred.join(" ")}`;
  }

  // 1. Required (2x) vs Preferred (1x) weighted keyword matching
  const kwResult = evaluateWeightedKeywords({
    textLower,
    requiredTerms,
    preferredTerms,
    matchesTerm,
  });
  const {
    exactKeywords,
    matchedRequired,
    missingRequired,
    matchedPreferred,
    missingPreferred,
    matchedKeywords,
    missingKeywords,
    totalTerms,
  } = kwResult;

  // 2. Semantic / Responsibility Coverage
  const jdTokens = tokenizeMeaningful(semanticSourceText);
  const resumeTokenSet = new Set(tokenizeMeaningful(cleanText));
  const overlapCount = jdTokens.filter((t) => resumeTokenSet.has(t)).length;
  const missingSemanticTerms = jdTokens.filter((t) => !resumeTokenSet.has(t)).slice(0, 12);
  const denominator = Math.min(jdTokens.length, 30);
  const semanticCoverage =
    denominator > 0 ? Math.min(100, Math.round((overlapCount / denominator) * 100)) : 0;

  // 3. Real HR Screening Audits (Proof-of-use, Title match, Experience years, Writing quality)
  const placement = evaluateKeywordPlacement({ sections, matchedKeywords, matchesTerm });
  const titleMatch = checkJobTitleMatch({ sections, targetRole: effectiveRole });
  const experienceCheck = checkExperienceYears({
    resumeText: cleanText,
    jobDescription: hasJd ? jobDescription : "",
  });
  const writingQuality = checkWritingQuality({ resumeText: cleanText, bulletLines });

  const hrAudit = {
    requiredMatched: matchedRequired,
    requiredMissing: missingRequired,
    preferredMatched: matchedPreferred,
    preferredMissing: missingPreferred,
    provenInExperience: placement.provenInExperience,
    skillsListOnly: placement.skillsListOnly,
    proofRate: placement.proofRate,
    titleMatch,
    experienceCheck,
    writingQuality,
    benchmarkSource: benchmark ? benchmark.source : "job_description",
  };

  // Weighted 35 / 25 / 20 / 20 score (100% deterministic)
  const wExact = Number((exactKeywords * 0.35).toFixed(1));
  const wSem = Number((semanticCoverage * 0.25).toFixed(1));
  const wImp = Number((impactQuantification * 0.2).toFixed(1));
  const wFmt = Number((formattingParseability * 0.2).toFixed(1));
  const overallScore = Math.max(0, Math.min(100, Math.round(wExact + wSem + wImp + wFmt)));
  const pointsLostTotal = Math.max(0, 100 - overallScore);

  const verdict = getHrVerdict({
    overallScore,
    exactKeywords,
    hasRoleOrJd: true,
  });

  if (missingRequired.length > 0) {
    warnings.unshift(
      `Missing ${missingRequired.length} must-have ${hasJd ? "JD" : benchmark.label} skill(s): ${missingRequired.slice(0, 8).join(", ")}`
    );
  }
  if (placement.skillsListOnly.length >= 3) {
    warnings.push(
      `${placement.skillsListOnly.length} matched skill(s) appear only in your SKILLS list with no Experience/Project proof: ${placement.skillsListOnly.slice(0, 5).join(", ")}`
    );
  }
  if (writingQuality.firstPersonCount > 0) {
    warnings.push(`Avoid first-person pronouns (I/me/my/we) — ${writingQuality.firstPersonCount} found.`);
  }
  if (writingQuality.clichesFound.length > 0) {
    warnings.push(`Replace generic buzzwords (${writingQuality.clichesFound.slice(0, 3).join(", ")}) with concrete outcomes.`);
  }
  if (titleMatch.checked && !titleMatch.matched) {
    warnings.push(titleMatch.label);
  }
  if (experienceCheck.checked && !experienceCheck.passed) {
    warnings.push(experienceCheck.detail);
  }

  const failedChecks = checks.filter((c) => !c.passed);
  const kwCategoryLabel = hasJd ? "Exact JD Keyword Match" : `Role Benchmark Keywords`;
  const rawDeductions = [
    {
      category: kwCategoryLabel,
      section: "SKILLS, SUMMARY & EXPERIENCE",
      maxPoints: 35,
      earnedPoints: wExact,
      lostPoints: Number(Math.max(0, 35 - wExact).toFixed(1)),
      whyLost:
        missingKeywords.length > 0
          ? `Matched ${matchedRequired.length}/${matchedRequired.length + missingRequired.length} must-have (2× weight) and ${matchedPreferred.length}/${matchedPreferred.length + missingPreferred.length} preferred skills (${exactKeywords}%).`
          : `All ${totalTerms} ${hasJd ? "JD" : `${benchmark.label} benchmark`} skills matched!`,
      howToRecover:
        missingKeywords.length > 0
          ? `Prioritize must-have skills first in SKILLS, mention top 2–3 in SUMMARY, and prove them inside Experience or Project bullets.`
          : "No changes needed here — full keyword credit earned.",
      missingItems: [...missingRequired.map((s) => `${s} (Must-have)`), ...missingPreferred].slice(0, 14),
    },
    {
      category: "Semantic Phrase Coverage",
      section: "SUMMARY, EXPERIENCE & PROJECTS",
      maxPoints: 25,
      earnedPoints: wSem,
      lostPoints: Number(Math.max(0, 25 - wSem).toFixed(1)),
      whyLost:
        missingSemanticTerms.length > 0
          ? `Covered ${overlapCount} of ${denominator} key ${hasJd ? "JD" : "role"} terms (${semanticCoverage}%).`
          : `Strong coverage of ${hasJd ? "JD" : "role"} terminology!`,
      howToRecover:
        missingSemanticTerms.length > 0
          ? `Mirror exact phrasing from ${hasJd ? "JD responsibilities" : `${benchmark.label} expectations`} inside your Experience & Project descriptions.`
          : "No changes needed here — full semantic credit earned.",
      missingItems: missingSemanticTerms.slice(0, 12),
    },
    {
      category: "Impact & Action Verbs",
      section: "EXPERIENCE, INTERNSHIPS & PROJECTS",
      maxPoints: 20,
      earnedPoints: wImp,
      lostPoints: Number(Math.max(0, 20 - wImp).toFixed(1)),
      whyLost:
        bulletCount === 0
          ? "No clear bullet points were detected under Experience, Internships, or Projects."
          : `${quantifiedBulletCount}/${bulletCount} bullets have measurable numbers and ${strongVerbCount}/${bulletCount} start with strong action verbs.`,
      howToRecover:
        bulletCount === 0
          ? "Add 3–5 bullet points describing what you built, what tools you used, and the measurable result."
          : "Start each bullet with a strong verb (Built, Engineered, Automated, Reduced, Deployed) and add real metrics (%, ms, users, requests, hours saved).",
      missingItems: unquantifiedBullets
        .slice(0, 4)
        .map((b) => `[${b.section}] Add real number → "${b.text.slice(0, 82)}${b.text.length > 82 ? "…" : ""}"`),
    },
    {
      category: "Formatting & Parseability",
      section: "CONTACT & SECTION HEADINGS",
      maxPoints: 20,
      earnedPoints: wFmt,
      lostPoints: Number(Math.max(0, 20 - wFmt).toFixed(1)),
      whyLost:
        failedChecks.length > 0
          ? `${failedChecks.length} of ${checks.length} ATS structural checks failed (~${(20 / checks.length).toFixed(1)} pts each).`
          : `All ${checks.length} ATS formatting & parseability checks passed!`,
      howToRecover:
        failedChecks.length > 0
          ? "Fix every failed check below (email, phone, LinkedIn/GitHub, standard section headers, safe word count, zero [X%] placeholders)."
          : "No changes needed here — clean ATS-friendly structure!",
      missingItems: failedChecks.map((c) => `${c.label}: ${c.detail}`),
    },
  ];

  const deductions = rawDeductions.sort((a, b) => b.lostPoints - a.lostPoints);

  const improvementPlan = [];
  for (const d of deductions) {
    if (d.lostPoints <= 0.4) continue;
    const priority = d.lostPoints >= 10 ? "HIGH" : d.lostPoints >= 4 ? "MEDIUM" : "LOW";
    const potentialGain = Math.round(d.lostPoints);
    let title = `Improve ${d.category}`;
    let exactSteps = [];

    if (d.category === kwCategoryLabel) {
      title = `Add ${missingRequired.length > 0 ? `${missingRequired.length} must-have` : `${missingKeywords.length} missing`} skill(s)`;
      exactSteps = [
        "Add truthful must-have skills (weighted 2×) to your SKILLS section first.",
        "Prove those skills inside 1–2 Experience or Project bullets so recruiters don't see a skills-only dump.",
        "Echo the top 2–3 terms inside your SUMMARY opening sentence.",
      ];
    } else if (d.category === "Semantic Phrase Coverage") {
      title = `Mirror key ${hasJd ? "JD" : "role"} phrases inside Experience & Projects`;
      exactSteps = [
        `Weave matching domain vocabulary naturally into existing bullets.`,
        "Keep your truthful experience — just align wording to how hiring managers describe the work.",
      ];
    } else if (d.category === "Impact & Action Verbs") {
      title = "Upgrade bullet openers & add real measurable outcomes";
      exactSteps = [
        ...(weakVerbBullets.length > 0
          ? [`Rewrite ${weakVerbBullets.length} weak opener(s) to start with verbs like Built, Engineered, Deployed, Automated, or Optimized.`]
          : []),
        ...(unquantifiedBullets.length > 0
          ? [`Add real numbers (%, latency ms, users, requests/day, test count, or time saved) to ${Math.min(unquantifiedBullets.length, 4)} bullet(s).`]
          : ["Add 3–5 clear bullet points under Experience or Projects."]),
        "Never use unfilled [X%] placeholders — only real numbers.",
      ];
    } else {
      title = `Fix ${failedChecks.length} failing ATS formatting check(s)`;
      exactSteps = failedChecks.map((c) => `${c.label} — ${c.detail}`);
    }

    improvementPlan.push({
      priority,
      section: d.section,
      title,
      pointsLost: d.lostPoints,
      potentialGain,
      details: d.whyLost,
      itemsToFix: d.missingItems,
      exactSteps,
    });
  }

  const lineFixes = buildLineFixes({
    sections,
    contact,
    bulletLines,
    targetRole: effectiveRole,
    missingKeywords: [...missingRequired, ...missingPreferred],
    hasSummary,
    hasSkillsSection,
    hasExpSection,
    hasEduSection,
    hasJd: true, // Always give keyword/role-aware line replacements (JD or Auto Role-Benchmark)
  });

  const knockoutChecks = evaluateKnockoutRules({
    resumeText: cleanText,
    jobDescription: hasJd ? jobDescription : "",
    hrAudit,
    hasJd,
  });

  if (layoutAudit?.warnings?.length > 0) {
    warnings.push(...layoutAudit.warnings);
  }

  return {
    mode: hasJd ? "jd-matched" : "standalone-ats",
    hasJobDescription: hasJd,
    isRoleBenchmarked: !hasJd,
    benchmarkRole: benchmark ? benchmark.label : "",
    overallScore,
    pointsLostTotal,
    targetScoreGoal: 95,
    grade: gradeFromScore(overallScore),
    hrVerdict: verdict.hrVerdict,
    hrVerdictLabel: verdict.hrVerdictLabel,
    hrVerdictReason: verdict.hrVerdictReason,
    hrAudit,
    layoutAudit,
    knockoutChecks,
    formula: `${wExact} (Keywords 35%) + ${wSem} (Relevance 25%) + ${wImp} (Impact 20%) + ${wFmt} (Format 20%) = ${overallScore}/100 (−${pointsLostTotal} pts lost)`,
    factors: {
      exactKeywords,
      semanticCoverage,
      impactQuantification,
      formattingParseability,
      sectionCompleteness,
      contentQuality,
    },
    scoreBreakdown: [
      {
        label: kwCategoryLabel,
        score: exactKeywords,
        weightPercent: 35,
        weightedPoints: wExact,
        maxPoints: 35,
        lostPoints: Number(Math.max(0, 35 - wExact).toFixed(1)),
        detail: `${matchedRequired.length}/${matchedRequired.length + missingRequired.length} must-have (2×) · ${matchedPreferred.length}/${matchedPreferred.length + missingPreferred.length} preferred`,
      },
      {
        label: "Semantic Phrase Coverage",
        score: semanticCoverage,
        weightPercent: 25,
        weightedPoints: wSem,
        maxPoints: 25,
        lostPoints: Number(Math.max(0, 25 - wSem).toFixed(1)),
        detail: `${overlapCount} of ${denominator} key ${hasJd ? "JD" : "role"} terms covered`,
      },
      {
        label: "Impact & Action Verbs",
        score: impactQuantification,
        weightPercent: 20,
        weightedPoints: wImp,
        maxPoints: 20,
        lostPoints: Number(Math.max(0, 20 - wImp).toFixed(1)),
        detail: `${quantifiedBulletCount}/${bulletCount} quantified bullets, ${strongVerbCount} strong verb openers`,
      },
      {
        label: "Formatting & Parseability",
        score: formattingParseability,
        weightPercent: 20,
        weightedPoints: wFmt,
        maxPoints: 20,
        lostPoints: Number(Math.max(0, 20 - wFmt).toFixed(1)),
        detail: `${checks.filter((c) => c.passed).length}/${checks.length} ATS structural checks passed`,
      },
    ],
    deductions,
    improvementPlan,
    lineFixes,
    missingSemanticTerms,
    matchedKeywords,
    missingKeywords,
    sectionInventory,
    stats: {
      wordCount,
      bulletCount,
      quantifiedBulletCount,
      strongVerbCount,
      placeholderCount,
    },
    warnings,
    checks,
  };
};
