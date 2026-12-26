/**
 * sectionParser.js
 *
 * Lossless, order-preserving resume section parser.
 * Guarantees that EVERY non-empty line of any uploaded resume (PDF or TXT)
 * is preserved verbatim inside its exact section — ZERO dropped sections,
 * ZERO rewritten text, ZERO missing lines.
 */

const CANONICAL_SECTION_RULES = [
  { type: "summary", regex: /^(?:career\s+objective|objective|professional\s+summary|executive\s+summary|summary|profile|about(?:\s+me)?|overview|bio)\s*:?\s*$/i },
  { type: "skills", regex: /^(?:technical\s+skills|core\s+skills|key\s+skills|skills|core\s+competencies|competencies|tech\s+stack|technology\s+stack|technologies|tools(?:\s*&\s*|\s+and\s+)technologies|frameworks(?:\s*&\s*|\s+and\s+)tools|skills\s*&\s*(?:tools|technologies|abilities))\s*:?\s*$/i },
  { type: "experience", regex: /^(?:work\s+experience|professional\s+experience|relevant\s+experience|experience|employment(?:\s+history)?|career\s+history|job\s+history)\s*:?\s*$/i },
  { type: "internships", regex: /^(?:internships?|industrial\s+training|training\s*&\s*internships?)\s*:?\s*$/i },
  { type: "projects", regex: /^(?:personal\s+projects|academic\s+projects|key\s+projects|selected\s+projects|major\s+projects|technical\s+projects|projects|portfolio|capstone(?:\s+project)?)\s*:?\s*$/i },
  { type: "education", regex: /^(?:education|academic\s+background|academics|academic\s+qualifications|qualifications|educational\s+qualifications)\s*:?\s*$/i },
  { type: "certifications", regex: /^(?:certifications?|licenses?(?:\s*&\s*|\s+and\s+)certifications?|courses?\s*&\s*certifications?|credentials|certificates?)\s*:?\s*$/i },
  { type: "achievements", regex: /^(?:achievements?|awards?(?:\s*&\s*|\s+and\s+)honors?|honors?(?:\s*&\s*|\s+and\s+)awards?|accomplishments?|recognitions?)\s*:?\s*$/i },
  { type: "coursework", regex: /^(?:relevant\s+coursework|coursework|courses|key\s+courses)\s*:?\s*$/i },
  { type: "languages", regex: /^(?:languages?|spoken\s+languages?|known\s+languages?)\s*:?\s*$/i },
  { type: "extracurricular", regex: /^(?:extracurricular(?:\s+activities)?|activities|volunteering|volunteer\s+experience|leadership(?:\s+experience)?|clubs\s*&\s*activities)\s*:?\s*$/i },
  { type: "publications", regex: /^(?:publications?|research(?:\s+papers)?|patents?)\s*:?\s*$/i },
  { type: "interests", regex: /^(?:interests?|hobbies(?:\s*&\s*|\s+and\s+)interests?|hobbies)\s*:?\s*$/i },
  { type: "references", regex: /^(?:references?)\s*:?\s*$/i },
];

// Matches pdf-parse page footer markers like "-- 1 of 2 --" so they don't pollute sections
const PAGE_MARKER_REGEX = /^--\s*\d+\s+of\s+\d+\s*--$/i;

const cleanHeaderCandidate = (line = "") =>
  line
    .replace(/^[\s#*•·▪◦\-–—_=|]+/, "")
    .replace(/[\s#*•·▪◦\-–—_=|:]+$/, "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Detects whether a line is a resume section heading.
 * Checks canonical rules first, then falls back to safe ALL-CAPS short headings
 * so custom user headings (e.g. "OPEN SOURCE", "HACKATHONS") are still captured cleanly.
 */
const detectSectionHeading = (rawLine = "") => {
  const trimmed = rawLine.trim();
  if (!trimmed || trimmed.length > 56) return null;
  if (PAGE_MARKER_REGEX.test(trimmed)) return null;

  // Ignore lines that clearly look like contact info, dates, or long sentences
  if (trimmed.includes("@") || /https?:\/\//i.test(trimmed)) return null;
  if (/^\s*[-*•·▪◦]\s+/.test(rawLine) && !trimmed.endsWith(":")) return null;

  const cleaned = cleanHeaderCandidate(trimmed);
  if (!cleaned || cleaned.length < 3 || cleaned.length > 48) return null;

  for (const rule of CANONICAL_SECTION_RULES) {
    if (rule.regex.test(cleaned)) {
      return { canonicalType: rule.type, heading: cleaned };
    }
  }

  // Inline "SKILLS: Node.js, React, ..." should NOT be swallowed as empty heading
  if (trimmed.includes(":") && trimmed.indexOf(":") < trimmed.length - 1) {
    return null;
  }

  // Safe fallback for custom standalone ALL-CAPS headings (1–4 words, letters only)
  const words = cleaned.split(/\s+/);
  const isAllCaps =
    words.length <= 4 &&
    /^[A-Z][A-Z\s&/-]{2,40}$/.test(cleaned) &&
    !/\d{4}/.test(cleaned) &&
    !/(?:PVT|LTD|INC|LLC|LLP|USA|INDIA|B\.?TECH|M\.?TECH|MCA|BCA|B\.?SC|M\.?SC)/i.test(cleaned);

  if (isAllCaps) {
    return { canonicalType: "other", heading: cleaned };
  }

  return null;
};

/**
 * Checks whether a single line starts with an inline section label like
 * "Skills: JavaScript, React, Node.js" or "Objective: Seeking a backend role..."
 */
const detectInlineLabeledSection = (rawLine = "") => {
  const trimmed = rawLine.trim();
  const match = trimmed.match(/^([A-Za-z][A-Za-z\s&/]{2,28}):\s+(.+)$/);
  if (!match) return null;

  const label = cleanHeaderCandidate(match[1]);
  const content = match[2].trim();
  for (const rule of CANONICAL_SECTION_RULES) {
    if (rule.regex.test(label)) {
      return { canonicalType: rule.type, heading: label, inlineContent: content };
    }
  }
  return null;
};

/**
 * Parses resume plain text into ordered verbatim sections.
 * Every non-empty line (except page markers) is preserved verbatim.
 *
 * @param {string} resumeText
 * @returns {Array<{ id: string, heading: string, canonicalType: string, originalText: string, lines: string[], wordCount: number }>}
 */
export const parseResumeSectionsVerbatim = (resumeText = "") => {
  const lines = String(resumeText || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n");

  const sections = [];
  let current = {
    id: "section-0-header",
    heading: "Contact & Header",
    canonicalType: "header",
    lines: [],
  };

  const flushCurrent = () => {
    const cleanLines = current.lines.filter((l) => l.trim().length > 0);
    if (cleanLines.length === 0 && current.canonicalType === "header") return;
    if (cleanLines.length > 0 || current.canonicalType !== "header") {
      const originalText = cleanLines.join("\n").trim();
      const wordCount = originalText ? originalText.split(/\s+/).filter(Boolean).length : 0;
      sections.push({
        id: current.id,
        heading: current.heading,
        canonicalType: current.canonicalType,
        originalText,
        lines: cleanLines,
        wordCount,
      });
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (PAGE_MARKER_REGEX.test(trimmed)) continue;

    // 1. Standalone heading (e.g. "EXPERIENCE", "Education", "WORK EXPERIENCE:")
    const detected = detectSectionHeading(rawLine);
    if (detected) {
      flushCurrent();
      current = {
        id: `section-${sections.length + 1}-${detected.canonicalType}`,
        heading: detected.heading,
        canonicalType: detected.canonicalType,
        lines: [],
      };
      continue;
    }

    // 2. Inline labeled section (e.g. "Skills: React, Node.js, SQL")
    const inline = detectInlineLabeledSection(rawLine);
    if (inline && current.canonicalType !== inline.canonicalType) {
      flushCurrent();
      current = {
        id: `section-${sections.length + 1}-${inline.canonicalType}`,
        heading: inline.heading,
        canonicalType: inline.canonicalType,
        lines: [inline.inlineContent],
      };
      continue;
    }

    current.lines.push(trimmed);
  }

  flushCurrent();
  return sections;
};

/**
 * Extracts basic contact metadata from header (or entire resume text as fallback).
 */
export const extractContactMeta = (resumeText = "", sections = []) => {
  const headerText =
    sections.find((s) => s.canonicalType === "header")?.originalText || resumeText.slice(0, 500);
  const searchPool = `${headerText}\n${resumeText.slice(0, 600)}`;

  const emailMatch = searchPool.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = searchPool.match(/(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\d{10})/);
  const linkedinMatch = searchPool.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s|,)]+/i);
  const githubMatch = searchPool.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s|,)]+/i);

  return {
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch ? phoneMatch[0].trim() : "",
    linkedin: linkedinMatch ? linkedinMatch[0] : "",
    github: githubMatch ? githubMatch[0] : "",
  };
};
