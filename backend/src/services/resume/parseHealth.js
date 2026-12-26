/**
 * parseHealth.js
 *
 * Deterministic ATS readability & parsed-structure diagnostic for the
 * Resume Upload & Parse page (`/resume`).
 *
 * Reuses `parseResumeSectionsVerbatim`, `extractContactMeta`, and `SKILL_TAXONOMY`
 * so users immediately see what an ATS actually extracted — sections, contact info,
 * detected skills, and any readability issues — without duplicating parser logic.
 */

import { parseResumeSectionsVerbatim, extractContactMeta } from "./sectionParser.js";
import { SKILL_TAXONOMY } from "../ai/skillTaxonomy.js";

const PLACEHOLDER_REGEX =
  /\[(?:X%|N\s+users?|X\s*(?:ms|min|hours?|days?)|your\s+metric|metric|amount)[^\]]*\]/gi;

const BAD_UNICODE_REGEX = /[\u2580-\u259F\u25A0-\u25FF\u2600-\u26FF]/;

// Extra strictness for short tokens that can match normal English prose
const AMBIGUOUS_PATTERNS = new Set([
  "\\bgo\\b",
  "\\bjs\\b",
  "\\bts\\b",
  "\\bpy\\b",
  "\\bci\\b",
  "\\bcd\\b",
]);

const extractCleanSkills = (text = "") => {
  const found = [];
  for (const entry of SKILL_TAXONOMY) {
    const matched = (entry.patterns || []).some((pattern) => {
      const src = pattern.source.toLowerCase();
      if (AMBIGUOUS_PATTERNS.has(src)) {
        // Require explicit uppercase token (e.g. "JS", "TS", "CI") or skip plain lowercase "go"
        if (src === "\\bgo\\b") {
          return /\b(?:Golang|Go\s+(?:lang|developer|engineer|API|backend|microservices))\b/.test(text);
        }
        return new RegExp(pattern.source).test(text);
      }
      return pattern.test(text);
    });
    if (matched) found.push(entry.name);
  }
  return [...new Set(found)];
};

const gradeReadability = (score) => {
  if (score >= 85) return "ATS-Ready";
  if (score >= 65) return "Good · Minor Checks";
  return "Needs Formatting Fixes";
};

/**
 * Analyzes extracted plain resume text for ATS readability & structure.
 *
 * @param {string} rawText
 * @returns {object} Readability snapshot (score, contact, sections, detectedSkills, checks, warnings)
 */
export const analyzeParsedResume = (rawText = "") => {
  const text = String(rawText || "").trim();
  if (!text) {
    return {
      readabilityScore: 0,
      readabilityGrade: "No Text Found",
      contact: { fullName: "", email: "", phone: "", linkedin: "", github: "" },
      sections: [],
      detectedSkills: [],
      stats: { wordCount: 0, lineCount: 0, bulletCount: 0, placeholderCount: 0 },
      checks: [],
      warnings: ["No extractable text found. Upload a text-based PDF or .txt resume."],
    };
  }

  const sectionsRaw = parseResumeSectionsVerbatim(text);
  const contact = extractContactMeta(text, sectionsRaw);
  const detectedSkills = extractCleanSkills(text);

  const sections = sectionsRaw.map((sec) => ({
    heading: sec.heading,
    canonicalType: sec.canonicalType,
    lineCount: (sec.lines || []).length,
    wordCount: (sec.originalText || "").split(/\s+/).filter(Boolean).length,
  }));

  const sectionTypes = new Set(sectionsRaw.map((s) => s.canonicalType));
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const lineCount = text.split(/\n/).filter((l) => l.trim().length > 0).length;
  const bulletCount = text
    .split(/\n/)
    .filter((l) => /^\s*(?:[-*•·▪◦–—]|\d+[.)])\s+\S/.test(l)).length;
  const placeholderCount = (text.match(PLACEHOLDER_REGEX) || []).length;
  const hasBadChars = BAD_UNICODE_REGEX.test(text);
  const hasStandardHeaders =
    sectionTypes.has("skills") &&
    (sectionTypes.has("experience") || sectionTypes.has("internships") || sectionTypes.has("projects"));
  const hasEducation = sectionTypes.has("education");
  const goodLength = wordCount >= 120 && wordCount <= 1050;

  const checks = [
    {
      label: "Email address readable",
      passed: Boolean(contact.email),
      detail: contact.email || "Not found — put your email in plain text at the top.",
    },
    {
      label: "Phone number readable",
      passed: Boolean(contact.phone),
      detail: contact.phone || "Optional, but helpful so recruiters can reach you.",
    },
    {
      label: "LinkedIn or GitHub link found",
      passed: Boolean(contact.linkedin || contact.github),
      detail:
        [contact.linkedin, contact.github].filter(Boolean).join(" · ") ||
        "Add a LinkedIn or GitHub URL in plain text.",
    },
    {
      label: "Standard core headings found",
      passed: hasStandardHeaders,
      detail: hasStandardHeaders
        ? "Skills and Experience/Projects headings recognized cleanly."
        : "Use standard headings like SKILLS, EXPERIENCE, or PROJECTS.",
    },
    {
      label: "Education heading recognized",
      passed: hasEducation,
      detail: hasEducation ? "Detected cleanly." : "Add an EDUCATION heading if applicable.",
    },
    {
      label: "Balanced length (120–1,050 words)",
      passed: goodLength,
      detail: `${wordCount} words extracted.`,
    },
    {
      label: "Clean ATS-safe characters",
      passed: !hasBadChars,
      detail: hasBadChars
        ? "Decorative icon/box characters found — some ATS parsers misread them."
        : "No garbled icons or block symbols detected.",
    },
    {
      label: "Zero unfilled placeholders",
      passed: placeholderCount === 0,
      detail:
        placeholderCount === 0
          ? "No draft brackets like [X%] found."
          : `${placeholderCount} unfilled placeholder(s) found — replace or remove before applying.`,
    },
    {
      label: "Bullet structure readable",
      passed: bulletCount >= 3,
      detail:
        bulletCount >= 3
          ? `${bulletCount} bullet lines detected cleanly.`
          : `Only ${bulletCount} bullet line(s) detected — use standard bullets (-) for achievements.`,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const readabilityScore = Math.round((passedCount / checks.length) * 100);
  const warnings = checks
    .filter((c) => !c.passed)
    .map((c) => `${c.label}: ${c.detail}`);

  return {
    readabilityScore,
    readabilityGrade: gradeReadability(readabilityScore),
    contact: {
      fullName: contact.fullName || "",
      email: contact.email || "",
      phone: contact.phone || "",
      linkedin: contact.linkedin || "",
      github: contact.github || "",
    },
    sections,
    detectedSkills,
    stats: {
      wordCount,
      lineCount,
      bulletCount,
      placeholderCount,
    },
    checks,
    warnings,
  };
};
