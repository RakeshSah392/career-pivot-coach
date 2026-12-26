/**
 * sectionAdvisor.js
 *
 * Non-destructive, Section-Wise Resume vs. JD Advisor.
 *
 * Strictly follows the user's 5-step pattern:
 *  1. Preserves EVERY uploaded resume section verbatim (ZERO silent edits, ZERO dropped sections).
 *  2. Compares each section individually against the target role & Job Description.
 *  3. Marks untouched/well-aligned sections explicitly as "No Change Needed — Keep As Is".
 *  4. For sections needing updates, pinpoints:
 *       - EXACT missing keywords belonging in that section
 *       - WHERE and WHAT to update/add
 *       - Optional ready-to-copy suggestion line (zero [X%] placeholders!)
 *  5. Flags completely missing essential sections (e.g. SKILLS, SUMMARY) with starter templates.
 */

import { z } from "zod";
import { parseJobDescription } from "../ai/jobParser.js";
import { parseResumeSectionsVerbatim, extractContactMeta } from "./sectionParser.js";
import { evaluateResumeAts } from "./atsScorer.js";
import { retrieveRelevantContext } from "../ai/ragEngine.js";
import {
  isAnyAiProviderConfigured,
  generateStructuredJson,
  redactPersonalInformation,
} from "../ai/provider.js";

const QUANT_REGEX =
  /(?:\b\d+(?:\.\d+)?%|\$\s*\d+|\b\d+(?:,\d{3})+\+?|\b\d+\s*(?:ms|s|sec|seconds?|min|hrs?|hours?|days?|weeks?|x|×|users?|requests?|rps|tests?|services?|pods?|apis?|endpoints?)\b)/i;

const PLACEHOLDER_REGEX =
  /\[(?:X%|N\s+users?|X\s*(?:ms|min|hours?|days?)|your\s+metric|metric|amount)[^\]]*\]/i;

const WEAK_OPENER_REGEX =
  /^(?:[-*•·]\s*)?(responsible for|helped(?: to| with)?|worked on|assisted in|involved in|was tasked with|did|made)\b/i;

const NON_SKILL_ROLE_WORDS = new Set([
  "senior", "junior", "mid", "mid-level", "lead", "staff", "principal",
  "associate", "intern", "engineer", "developer", "architect", "manager",
  "specialist", "analyst", "consultant", "designer", "head", "director",
  "vp", "fullstack", "full-stack", "frontend", "backend", "platform",
  "software", "web", "app", "application", "cloud", "systems", "system",
  "remote", "hybrid", "onsite", "technical", "product", "solutions",
]);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const containsTerm = (text = "", term = "") => {
  const t = String(term || "").toLowerCase().trim();
  if (!t) return false;
  if (t.includes("+") || t.includes("#") || t.includes(".")) {
    return text.toLowerCase().includes(t);
  }
  return new RegExp(`\\b${escapeRegex(t)}\\b`, "i").test(text);
};

const extractBullets = (lines = []) =>
  lines
    .filter((l) => /^\s*(?:[-*•·▪◦–—]|\d+[.)])\s+/.test(l) || l.length >= 45)
    .map((l) => l.replace(/^\s*(?:[-*•·▪◦–—]|\d+[.)])\s+/, "").trim())
    .filter(Boolean);

const extractExistingSkills = (text = "") =>
  text
    .split(/[\n,|;•·]+/)
    .map((s) => s.replace(/^[A-Za-z\s&/]+:\s*/, "").trim())
    .filter((s) => s.length >= 2 && s.length <= 45);

const OFF_TOPIC_TERMS = [
  "photoshop", "illustrator", "indesign", "premiere", "after effects", "lightroom",
  "canva", "video editing", "tally", "bookkeeping", "accounting", "payroll",
  "cold calling", "cash handling", "cashier", "retail", "bartending",
  "front desk", "receptionist", "ms paint", "foxpro", "cobol", "fortran",
];

// Zod v4 schema for optional heavy-tier AI wording polish
const aiAdviceSchema = z.object({
  sectionNotes: z
    .array(
      z.object({
        sectionId: z.string().trim(),
        extraTip: z.string().trim().min(8).max(260),
      })
    )
    .max(12)
    .default([]),
});

/**
 * Generates a complete, non-destructive section-wise resume vs. JD advisory report.
 */
export const buildSectionWiseReview = async ({
  resumeText = "",
  filename = "",
  targetRole = "",
  company = "",
  jobDescription = "",
  consentToAiProcessing = false,
}) => {
  const cleanResume = String(resumeText || "").trim();
  if (!cleanResume) {
    const err = new Error("No resume text available. Please upload a PDF or TXT resume first.");
    err.statusCode = 400;
    throw err;
  }

  const sections = parseResumeSectionsVerbatim(cleanResume);
  const contact = extractContactMeta(cleanResume, sections);
  const parsedJob = parseJobDescription(targetRole || "Software Engineer", jobDescription);

  const atsReport = evaluateResumeAts({
    resumeText: cleanResume,
    targetRole,
    jobDescription,
  });

  // Clean skill keywords (exclude generic title adjectives like "Senior", "Platform")
  const skillMissingKeywords = (atsReport.missingKeywords || []).filter(
    (k) => !NON_SKILL_ROLE_WORDS.has(String(k).toLowerCase())
  );
  const requiredSet = new Set((parsedJob.requiredSkills || []).map((s) => s.toLowerCase()));
  const jdLower = `${targetRole} ${jobDescription}`.toLowerCase();

  // Optional RAG retrieval for context notes
  const ragRes = await retrieveRelevantContext({
    query: `${targetRole} ${jobDescription.slice(0, 1000)}`,
    documents: sections.map((s) => ({ id: s.id, source: s.heading, text: s.originalText })),
    chunkSize: 500,
    overlap: 60,
    topK: 4,
    useEmbeddings: Boolean(consentToAiProcessing),
  });

  const sectionReviews = [];
  const presentTypes = new Set(sections.map((s) => s.canonicalType));

  for (const sec of sections) {
    const secLower = sec.originalText.toLowerCase();
    const suggestions = [];
    const keywordsToAdd = [];
    const offTopicNotes = [];

    // ── Contact & Header ────────────────────────────────────────────────────
    if (sec.canonicalType === "header") {
      if (!contact.email) {
        suggestions.push({
          target: "Header / Contact Line",
          action: "Add missing email address",
          suggestionText: "Include a clear professional email (e.g., name@domain.com) directly under your name.",
        });
      }
      if (!contact.phone) {
        suggestions.push({
          target: "Header / Contact Line",
          action: "Add phone number",
          suggestionText: "Add a reachable phone number for recruiter callbacks.",
        });
      }
      if (!contact.linkedin && !contact.github) {
        suggestions.push({
          target: "Header / Contact Line",
          action: "Add LinkedIn or GitHub profile",
          suggestionText: "Include your LinkedIn or GitHub URL so hiring managers can verify your work.",
        });
      }

      const status = suggestions.length === 0 ? "KEEP" : "UPDATE";
      sectionReviews.push({
        id: sec.id,
        heading: sec.heading,
        canonicalType: sec.canonicalType,
        status,
        verdictLabel: status === "KEEP" ? "No Change Needed — Keep As Is" : "Update Recommended",
        originalText: sec.originalText,
        reason:
          status === "KEEP"
            ? "Your contact details (email, phone, and links) are clearly readable for ATS parsers."
            : "Add the missing contact field(s) below so recruiters and ATS parsers can reach you.",
        keywordsToAdd,
        offTopicNotes,
        suggestions,
        copyableExample: "",
      });
      continue;
    }

    // ── Objective / Summary ─────────────────────────────────────────────────
    if (sec.canonicalType === "summary") {
      const hasPlaceholder = PLACEHOLDER_REGEX.test(sec.originalText);
      const roleTokens = String(targetRole || "")
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !["with", "from", "that", "your", "team"].includes(w));
      const matchesRole = roleTokens.length === 0 || roleTokens.some((w) => secLower.includes(w));
      const matchedInSummary = (atsReport.matchedKeywords || []).filter((k) =>
        containsTerm(secLower, k)
      );
      const topMissingForSummary = skillMissingKeywords
        .filter((k) => !containsTerm(secLower, k))
        .slice(0, 4);

      if (hasPlaceholder) {
        suggestions.push({
          target: `${sec.heading} text`,
          action: "Remove unfilled placeholder",
          suggestionText: "Replace any bracketed placeholder like [X%] with a real number or clean phrasing.",
        });
      }
      if (!matchesRole && targetRole) {
        suggestions.push({
          target: `${sec.heading} opening line`,
          action: "Mention your target role title naturally",
          suggestionText: `Include "${targetRole}" in your first line so ATS keyword match and recruiters immediately see your fit.`,
        });
      }
      if (matchedInSummary.length < 2 && topMissingForSummary.length > 0) {
        keywordsToAdd.push(...topMissingForSummary.slice(0, 3));
        suggestions.push({
          target: `${sec.heading} skills sentence`,
          action: "Highlight 2–3 core JD keywords you genuinely know",
          suggestionText: `Weave only the skills you truly have experience with from: ${topMissingForSummary.slice(0, 3).join(", ")}.`,
        });
      }
      if (/\bsmern\b/i.test(sec.originalText)) {
        suggestions.push({
          target: `${sec.heading} typo`,
          action: 'Fix casing/typo "SMern"',
          suggestionText: 'Change "SMern" to "MERN" (and capitalize the first word of the sentence).',
        });
      }

      const status = suggestions.length === 0 ? "KEEP" : "UPDATE";
      const copyableExample =
        status === "UPDATE"
          ? `${sec.originalText.replace(/\[[^\]]*\]/g, "").replace(/\bsmern\b/gi, "MERN").trim()}${
              keywordsToAdd.length > 0
                ? ` Experienced with ${keywordsToAdd.join(", ")}.`
                : ""
            }`.replace(/\s+/g, " ")
          : "";

      sectionReviews.push({
        id: sec.id,
        heading: sec.heading,
        canonicalType: sec.canonicalType,
        status,
        verdictLabel: status === "KEEP" ? "No Change Needed — Keep As Is" : "Update Recommended",
        originalText: sec.originalText,
        reason:
          status === "KEEP"
            ? `Your ${sec.heading} already aligns well with "${targetRole || "the target role"}" and contains zero placeholders.`
            : `Targeted tweaks suggested for ${sec.heading} — your existing voice stays intact.`,
        keywordsToAdd,
        offTopicNotes,
        suggestions,
        copyableExample,
      });
      continue;
    }

    // ── Skills Section ──────────────────────────────────────────────────────
    if (sec.canonicalType === "skills") {
      const existing = extractExistingSkills(sec.originalText);
      const missingForSkills = skillMissingKeywords.filter((k) => !containsTerm(secLower, k));
      const offTopic = existing.filter(
        (s) =>
          OFF_TOPIC_TERMS.some((term) => s.toLowerCase().includes(term)) &&
          !jdLower.includes(s.toLowerCase())
      );

      if (missingForSkills.length > 0) {
        keywordsToAdd.push(...missingForSkills);
        const reqMissing = missingForSkills.filter((k) => requiredSet.has(k.toLowerCase()));
        const prefMissing = missingForSkills.filter((k) => !requiredSet.has(k.toLowerCase()));

        if (reqMissing.length > 0) {
          suggestions.push({
            target: `${sec.heading} — Required JD Skills`,
            action: "Add missing required skills you genuinely know",
            suggestionText: `Add: ${reqMissing.join(", ")}`,
          });
        }
        if (prefMissing.length > 0) {
          suggestions.push({
            target: `${sec.heading} — Preferred JD Skills`,
            action: "Optionally add relevant preferred skills",
            suggestionText: `Consider adding (if you have used them): ${prefMissing.join(", ")}`,
          });
        }
      }

      if (offTopic.length > 0) {
        offTopicNotes.push(...offTopic);
        suggestions.push({
          target: `${sec.heading} — Unrelated entries`,
          action: "Consider removing off-topic skills to keep focus sharp",
          suggestionText: `These appear unrelated to "${targetRole}": ${offTopic.join(", ")}`,
        });
      }

      const status = suggestions.length === 0 ? "KEEP" : "UPDATE";
      const keptSkills = existing.filter((s) => !offTopic.includes(s));
      const copyableExample =
        status === "UPDATE"
          ? [...new Set([...keptSkills, ...missingForSkills])].join(", ")
          : "";

      sectionReviews.push({
        id: sec.id,
        heading: sec.heading,
        canonicalType: sec.canonicalType,
        status,
        verdictLabel: status === "KEEP" ? "No Change Needed — Keep As Is" : "Update Recommended",
        originalText: sec.originalText,
        reason:
          status === "KEEP"
            ? "Every extracted JD skill is already covered in your Skills section."
            : `${missingForSkills.length} missing JD keyword(s) identified for this section${offTopic.length > 0 ? ` and ${offTopic.length} unrelated skill(s) flagged` : ""}.`,
        keywordsToAdd,
        offTopicNotes,
        suggestions,
        copyableExample,
      });
      continue;
    }

    // ── Experience & Internships ────────────────────────────────────────────
    if (sec.canonicalType === "experience" || sec.canonicalType === "internships") {
      const bullets = extractBullets(sec.lines);
      const missingInExp = skillMissingKeywords.filter((k) => !containsTerm(secLower, k));

      const weakBullets = bullets.filter((b) => WEAK_OPENER_REGEX.test(b));
      const unquantifiedBullets = bullets.filter(
        (b) => b.length >= 25 && !QUANT_REGEX.test(b) && !PLACEHOLDER_REGEX.test(b)
      );
      const placeholderBullets = bullets.filter((b) => PLACEHOLDER_REGEX.test(b));

      if (placeholderBullets.length > 0) {
        suggestions.push({
          target: `${sec.heading} (placeholder found)`,
          action: "Replace unfilled [X%] placeholder with a real metric",
          suggestionText: `"${placeholderBullets[0].slice(0, 90)}${placeholderBullets[0].length > 90 ? "…" : ""}"`,
        });
      }
      if (weakBullets.length > 0) {
        suggestions.push({
          target: `${sec.heading} — Bullet opener`,
          action: "Start with a stronger action verb",
          suggestionText: `Replace weak phrasing (e.g. "Worked on / Responsible for") in: "${weakBullets[0].slice(0, 90)}${weakBullets[0].length > 90 ? "…" : ""}" with verbs like Built, Engineered, Deployed, or Automated.`,
        });
      }
      if (missingInExp.length > 0) {
        keywordsToAdd.push(...missingInExp.slice(0, 5));
        suggestions.push({
          target: `${sec.heading} — JD keyword context`,
          action: "Show real usage of matching JD keywords inside 1–2 bullets",
          suggestionText: `Where truthful, mention which project/role used: ${missingInExp.slice(0, 5).join(", ")}. ATS scores reward skills proven in Experience, not just listed in Skills.`,
        });
      }
      if (unquantifiedBullets.length >= 2) {
        suggestions.push({
          target: `${sec.heading} — Measurable impact`,
          action: "Add a real number to 1–2 key bullets",
          suggestionText: `Consider adding real latency, user count, test coverage, or time-saved numbers to "${unquantifiedBullets[0].slice(0, 80)}${unquantifiedBullets[0].length > 80 ? "…" : ""}".`,
        });
      }

      const status = suggestions.length === 0 ? "KEEP" : "UPDATE";
      sectionReviews.push({
        id: sec.id,
        heading: sec.heading,
        canonicalType: sec.canonicalType,
        status,
        verdictLabel: status === "KEEP" ? "No Change Needed — Keep As Is" : "Update Recommended",
        originalText: sec.originalText,
        reason:
          status === "KEEP"
            ? `Your ${sec.heading} section uses strong action verbs, real evidence, and JD-aligned terms — no change needed.`
            : `${suggestions.length} targeted improvement(s) suggested while keeping all your job titles, employers, and dates unchanged.`,
        keywordsToAdd,
        offTopicNotes,
        suggestions,
        copyableExample: "",
      });
      continue;
    }

    // ── Projects ────────────────────────────────────────────────────────────
    if (sec.canonicalType === "projects") {
      const missingInProj = skillMissingKeywords.filter((k) => !containsTerm(secLower, k));
      const hasLink = /https?:\/\/|github\.com/i.test(sec.originalText);

      if (missingInProj.length > 0) {
        keywordsToAdd.push(...missingInProj.slice(0, 4));
        suggestions.push({
          target: `${sec.heading} — Tech stack tags`,
          action: "List exact matching stack keywords used in each project",
          suggestionText: `If any project genuinely used these, explicitly name them in the project tech line: ${missingInProj.slice(0, 4).join(", ")}.`,
        });
      }
      if (!hasLink) {
        suggestions.push({
          target: `${sec.heading} — Proof link`,
          action: "Add GitHub or live demo link",
          suggestionText: "Include a repo or live URL next to your strongest project for instant recruiter credibility.",
        });
      }

      const status = suggestions.length === 0 ? "KEEP" : "UPDATE";
      sectionReviews.push({
        id: sec.id,
        heading: sec.heading,
        canonicalType: sec.canonicalType,
        status,
        verdictLabel: status === "KEEP" ? "No Change Needed — Keep As Is" : "Update Recommended",
        originalText: sec.originalText,
        reason:
          status === "KEEP"
            ? "Your Projects section clearly showcases relevant work and tech links — keep it as is."
            : "Small targeted additions can make your projects align even better with the JD.",
        keywordsToAdd,
        offTopicNotes,
        suggestions,
        copyableExample: "",
      });
      continue;
    }

    // ── Education, Certifications, Achievements, Languages, Coursework, Other ──
    const hasPlaceholder = PLACEHOLDER_REGEX.test(sec.originalText);
    if (hasPlaceholder) {
      suggestions.push({
        target: sec.heading,
        action: "Remove unfilled placeholder",
        suggestionText: "Delete or replace any bracketed placeholder text.",
      });
    }

    const status = suggestions.length === 0 ? "KEEP" : "UPDATE";
    sectionReviews.push({
      id: sec.id,
      heading: sec.heading,
      canonicalType: sec.canonicalType,
      status,
      verdictLabel: status === "KEEP" ? "No Change Needed — Keep As Is" : "Update Recommended",
      originalText: sec.originalText,
      reason:
        status === "KEEP"
          ? `Your ${sec.heading} section looks clean and accurate for "${targetRole || "this role"}" — no change needed.`
          : "Please clean up the flagged placeholder.",
      keywordsToAdd,
      offTopicNotes,
      suggestions,
      copyableExample: "",
    });
  }

  // Flag completely missing high-value ATS sections (never fabricate them!)
  const essentialSections = [
    {
      type: "summary",
      heading: "Summary / Objective",
      reason: "A 2–3 line role-targeted summary helps both ATS keyword matching and 6-second recruiter scans.",
      starter: targetRole
        ? `${targetRole} focused on building reliable, well-tested production systems with ${
            (atsReport.matchedKeywords || []).slice(0, 4).join(", ") || "modern engineering tools"
          }.`
        : "Software Engineer focused on building reliable, well-tested production systems.",
    },
    {
      type: "skills",
      heading: "Skills",
      reason: "ATS parsers heavily weight a clearly labeled SKILLS section.",
      starter: [...new Set([...(atsReport.matchedKeywords || []), ...skillMissingKeywords.slice(0, 6)])].join(", "),
    },
    {
      type: "experience",
      heading: "Experience",
      reason: "No standard Experience section heading was detected. Use 'EXPERIENCE' or 'WORK EXPERIENCE' so ATS parsers find your history.",
      starter: "Role Title — Company Name | Start Date - End Date\n- Action verb + what you built + real outcome/tool used.",
    },
    {
      type: "education",
      heading: "Education",
      reason: "No standard Education section heading was detected. Include 'EDUCATION' if applicable.",
      starter: "Degree — University Name | Graduation Year",
    },
  ];

  for (const req of essentialSections) {
    if (req.type === "experience" && presentTypes.has("internships")) continue;
    if (!presentTypes.has(req.type)) {
      sectionReviews.push({
        id: `missing-${req.type}`,
        heading: req.heading,
        canonicalType: req.type,
        status: "MISSING",
        verdictLabel: "Missing Section — Add Recommended",
        originalText: "",
        reason: req.reason,
        keywordsToAdd: req.type === "skills" ? skillMissingKeywords.slice(0, 10) : [],
        offTopicNotes: [],
        suggestions: [
          {
            target: `Add "${req.heading.toUpperCase()}" section`,
            action: "Add this standard heading to improve ATS parsing",
            suggestionText: req.starter,
          },
        ],
        copyableExample: req.starter,
      });
    }
  }

  // Optional heavy-tier AI micro-coaching notes (strictly additive, never modifies originalText!)
  let metadata = {
    engine: "section-wise-advisor-v4",
    isAiGenerated: false,
    transparencyNotice:
      "Your original resume text was scanned verbatim and NEVER modified. Every suggestion is deterministic and section-specific.",
  };

  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const updateSections = sectionReviews.filter((s) => s.status === "UPDATE").slice(0, 6);
    if (updateSections.length > 0) {
      const aiRes = await generateStructuredJson({
        task: "ats_audit",
        tier: "heavy",
        systemInstruction: `You are a Principal Technical Recruiter giving concise, honest section-wise resume feedback.
Never rewrite or invent fake claims/metrics. Give 1 sharp, practical tip per section ID provided. Return strictly valid JSON.`,
        userPrompt: `TARGET ROLE: ${targetRole}${company ? ` at ${company}` : ""}
MISSING KEYWORDS: ${skillMissingKeywords.slice(0, 12).join(", ")}
SECTIONS NEEDING UPDATES:
${updateSections
  .map(
    (s) =>
      `- sectionId: "${s.id}" (${s.heading})\n  text: ${redactPersonalInformation(s.originalText.slice(0, 400))}`
  )
  .join("\n")}

Return JSON: { "sectionNotes": [{ "sectionId": "...", "extraTip": "1 concise practical tip" }] }`,
        schema: aiAdviceSchema,
        temperature: 0.2,
      });

      if (aiRes?.data?.sectionNotes?.length) {
        const noteMap = new Map(aiRes.data.sectionNotes.map((n) => [n.sectionId, n.extraTip]));
        for (const sr of sectionReviews) {
          const tip = noteMap.get(sr.id);
          if (tip) {
            sr.suggestions.push({
              target: `${sr.heading} — Recruiter Note`,
              action: "Contextual AI suggestion",
              suggestionText: tip,
            });
          }
        }
        metadata = {
          engine: `${aiRes.provider}:${aiRes.model} + section-wise-advisor-v4`,
          isAiGenerated: true,
          transparencyNotice: `Original resume kept 100% intact. Enriched with anonymized recruiter notes from ${aiRes.provider} (${aiRes.model}).`,
        };
      }
    }
  }

  return {
    filename: filename || "Uploaded Resume",
    targetRole: targetRole || "General Role Check",
    targetCompany: company,
    atsScore: atsReport,
    summary: {
      totalSections: sectionReviews.length,
      keepCount: sectionReviews.filter((s) => s.status === "KEEP").length,
      updateCount: sectionReviews.filter((s) => s.status === "UPDATE").length,
      missingCount: sectionReviews.filter((s) => s.status === "MISSING").length,
      totalMatchedKeywords: atsReport.matchedKeywords.length,
      totalMissingKeywords: skillMissingKeywords.length,
    },
    matchedKeywords: atsReport.matchedKeywords,
    missingKeywords: skillMissingKeywords,
    sectionReviews,
    ragMode: ragRes.mode,
    metadata,
  };
};
