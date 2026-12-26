/**
 * structureExtractor.js
 *
 * Parses newline-preserved resume text into clean structured sections:
 * contact, summary, skills[], experience[], projects[], education[], certifications[].
 */

const SECTION_PATTERNS = {
  summary: /^(?:summary|professional summary|profile|objective|about me|executive summary)\s*:?\s*$/i,
  skills: /^(?:skills|technical skills|core competencies|tech stack|technologies|tools\s*&\s*technologies|key skills)\s*:?\s*$/i,
  experience: /^(?:experience|work experience|professional experience|employment(?: history)?|career history)\s*:?\s*$/i,
  projects: /^(?:projects|personal projects|key projects|selected projects|portfolio|academic projects)\s*:?\s*$/i,
  education: /^(?:education|academic background|academics|qualifications)\s*:?\s*$/i,
  certifications: /^(?:certifications?|licenses?\s*&\s*certifications?|credentials|awards?)\s*:?\s*$/i,
};

const BULLET_PREFIX = /^\s*(?:[-*•·▪◦–—]|\d+[.)])\s+/;

const detectHeader = (line = "") => {
  const cleaned = line.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9:&/\s]+$/g, "").trim();
  if (!cleaned || cleaned.length > 48) return null;
  for (const [section, regex] of Object.entries(SECTION_PATTERNS)) {
    if (regex.test(cleaned)) return section;
  }
  return null;
};

const parseContactInfo = (headerLines = [], fallback = {}) => {
  const combined = headerLines.join(" | ");
  const emailMatch = combined.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = combined.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const linkMatches =
    combined.match(/(?:https?:\/\/[^\s|,]+|(?:linkedin\.com\/in|github\.com)\/[^\s|,]+)/gi) || [];

  let name = fallback.fullName || "";
  if (headerLines.length > 0) {
    const first = headerLines[0].trim();
    const looksLikeName =
      first.length >= 2 &&
      first.length <= 60 &&
      !first.includes("@") &&
      !/\d{3}/.test(first) &&
      !/https?:\/\//i.test(first);
    if (looksLikeName) name = first;
  }

  // Try extracting a short location token (e.g. "City, ST" or "Remote")
  let location = "";
  const locMatch = combined.match(/\b([A-Z][a-zA-Z.\s]{2,20},\s*[A-Z]{2}|Remote)\b/);
  if (locMatch) location = locMatch[1].trim();

  return {
    name,
    email: emailMatch ? emailMatch[0] : fallback.email || "",
    phone: phoneMatch ? phoneMatch[0].trim() : "",
    location,
    links: [...new Set(linkMatches)],
  };
};

const groupEntries = (lines = []) => {
  const entries = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (BULLET_PREFIX.test(rawLine)) {
      const bullet = line.replace(BULLET_PREFIX, "").trim();
      if (!current) {
        current = { heading: "", bullets: [] };
      }
      if (bullet) current.bullets.push(bullet);
    } else {
      // Non-bullet line: start a new role/project heading if concise or no current entry
      const looksLikeHeading =
        line.length <= 120 &&
        (/\b(20\d{2}|19\d{2}|present|current)\b/i.test(line) ||
          line.includes("—") ||
          line.includes(" | ") ||
          line.includes(" - ") ||
          !current ||
          current.bullets.length > 0);

      if (looksLikeHeading) {
        if (current) entries.push(current);
        current = { heading: line, bullets: [] };
      } else {
        current.bullets.push(line);
      }
    }
  }
  if (current) entries.push(current);
  return entries;
};

const extractSkillsList = (lines = [], fallbackSkills = []) => {
  const raw = lines.join("\n");
  if (!raw.trim()) return [...new Set(fallbackSkills)];

  const tokens = raw
    .replace(BULLET_PREFIX, "")
    .split(/[\n,|;•·]+/)
    .map((s) => s.replace(/^[A-Za-z\s&/]+:\s*/, "").trim())
    .filter((s) => s.length >= 2 && s.length <= 45);

  const merged = [...new Set([...tokens, ...fallbackSkills])];
  return merged.slice(0, 60);
};

/**
 * Extracts structured resume JSON from plain text while preserving real content.
 */
export const extractStructuredResume = (resumeText = "", candidateFallback = {}) => {
  const lines = resumeText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n");

  const buckets = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
  };

  let current = "header";
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const detected = detectHeader(trimmed);
    if (detected) {
      current = detected;
      continue;
    }

    buckets[current].push(line);
  }

  const contact = parseContactInfo(buckets.header, candidateFallback);
  const summary = buckets.summary.map((l) => l.trim()).join(" ").trim();
  const skills = extractSkillsList(buckets.skills, candidateFallback.skills || []);
  const experience = groupEntries(buckets.experience);
  const projects = groupEntries(buckets.projects);
  const education = buckets.education.map((l) => l.replace(BULLET_PREFIX, "").trim()).filter(Boolean);
  const certifications = buckets.certifications.map((l) => l.replace(BULLET_PREFIX, "").trim()).filter(Boolean);

  // Fallback: if no experience/projects headers existed, capture bullet lines as experience
  if (experience.length === 0 && projects.length === 0) {
    const looseBullets = buckets.header
      .filter((l) => BULLET_PREFIX.test(l))
      .map((l) => l.replace(BULLET_PREFIX, "").trim())
      .filter(Boolean);
    if (looseBullets.length > 0) {
      experience.push({ heading: candidateFallback.currentTitle || "Experience", bullets: looseBullets });
    }
  }

  return {
    contact,
    summary,
    skills,
    experience,
    projects,
    education,
    certifications,
  };
};

/**
 * Renders structured resume back into clean single-column plain text.
 */
export const renderStructuredResumeText = (structured = {}) => {
  const blocks = [];
  const c = structured.contact || {};

  if (c.name) blocks.push(c.name);
  const contactMeta = [c.email, c.phone, c.location, ...(c.links || [])].filter(Boolean).join(" | ");
  if (contactMeta) blocks.push(contactMeta);

  if (structured.summary) {
    blocks.push("", "SUMMARY", structured.summary);
  }

  if (structured.skills?.length > 0) {
    blocks.push("", "SKILLS", structured.skills.join(", "));
  }

  if (structured.experience?.length > 0) {
    blocks.push("", "EXPERIENCE");
    for (const exp of structured.experience) {
      if (exp.heading) blocks.push(exp.heading);
      for (const b of exp.bullets || []) {
        blocks.push(`- ${b}`);
      }
    }
  }

  if (structured.projects?.length > 0) {
    blocks.push("", "PROJECTS");
    for (const proj of structured.projects) {
      if (proj.heading) blocks.push(proj.heading);
      for (const b of proj.bullets || []) {
        blocks.push(`- ${b}`);
      }
    }
  }

  if (structured.education?.length > 0) {
    blocks.push("", "EDUCATION");
    for (const edu of structured.education) {
      blocks.push(edu);
    }
  }

  if (structured.certifications?.length > 0) {
    blocks.push("", "CERTIFICATIONS");
    for (const cert of structured.certifications) {
      blocks.push(`- ${cert}`);
    }
  }

  return blocks.join("\n").replace(/\n{3,}/g, "\n\n").trim();
};
