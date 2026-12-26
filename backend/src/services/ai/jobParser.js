/**
 * jobParser.js
 *
 * Deterministic semantic parser for job descriptions with hash-based caching
 * and JD Red-Flag & Fit Reality Check heuristics.
 * Works across ANY role/stack (Fullstack, AI Agents, QA/SDET, Cloud DevOps, etc.).
 */

import { SKILL_TAXONOMY } from "./skillTaxonomy.js";
import { jdParseCache } from "../cache.js";

/**
 * Normalises text into readable lines, stripping excessive whitespace and formatting.
 */
const cleanLines = (text) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/**
 * Extracts minimum/maximum years of experience requested in a job description.
 */
const extractRequiredYears = (text) => {
  const matches = [...text.matchAll(/\b(\d{1,2})\s*(?:\+|plus|\s*-\s*(\d{1,2})|\s+to\s+(\d{1,2}))?\s*years?(?:\s+of)?(?:\s+\w+){0,3}\s+experience\b/gi)];
  if (matches.length === 0) return null;

  let minYears = null;
  let maxYears = null;
  for (const m of matches) {
    const start = parseInt(m[1], 10);
    const end = m[2] ? parseInt(m[2], 10) : m[3] ? parseInt(m[3], 10) : null;
    if (Number.isFinite(start) && start <= 25) {
      if (minYears === null || start > minYears) minYears = start;
      if (end && end <= 30 && (maxYears === null || end > maxYears)) maxYears = end;
    }
  }
  return minYears !== null ? { min: minYears, max: maxYears } : null;
};

/**
 * Detects seniority implied by the job title.
 */
const detectTitleSeniority = (jobTitle = "") => {
  const lower = jobTitle.toLowerCase();
  if (/\b(intern|trainee|apprentice|fresher|entry[- ]level|graduate)\b/.test(lower)) {
    return { level: "entry", label: "Entry-Level / Intern", typicalMaxYears: 2 };
  }
  if (/\b(junior|jr\.?|associate)\b/.test(lower)) {
    return { level: "junior", label: "Junior / Associate", typicalMaxYears: 3 };
  }
  if (/\b(staff|principal|distinguished|architect|head of|vp|director)\b/.test(lower)) {
    return { level: "staff", label: "Staff / Principal / Lead", typicalMaxYears: 20 };
  }
  if (/\b(senior|sr\.?|lead)\b/.test(lower)) {
    return { level: "senior", label: "Senior / Lead", typicalMaxYears: 15 };
  }
  return { level: "mid", label: "Mid-Level", typicalMaxYears: 7 };
};

/**
 * Infers the primary role family/domain from title first, then required skills.
 */
const detectRoleDomain = (jobTitle = "", requiredSkills = []) => {
  const titleLower = jobTitle.toLowerCase();
  const domainPatterns = [
    ["qa_sdet", /\b(sdet|qa|quality assurance|test automation|tester|testing engineer)\b/],
    ["ai_agents", /\b(ai agent|agentic|llm|rag|machine learning|ml engineer|ai engineer|genai)\b/],
    ["cloud_devops", /\b(devops|sre|platform engineer|cloud engineer|infrastructure|infra engineer)\b/],
    ["frontend", /\b(frontend|front[- ]end|ui engineer|react developer|angular|vue)\b/],
    ["data_engineering", /\b(data engineer|analytics engineer|etl)\b/],
    ["backend", /\b(backend|back[- ]end|api engineer|node\.?js developer|java developer)\b/],
  ];

  // 1. Trust explicit job title first
  for (const [domain, regex] of domainPatterns) {
    if (regex.test(titleLower)) return domain;
  }

  // 2. Fallback to required skills (never preferred-only noise)
  const reqText = requiredSkills.join(" ").toLowerCase();
  if (/\b(playwright|selenium|cypress|appium|jmeter|test strategy)\b/.test(reqText)) return "qa_sdet";
  if (/\b(ai agents|rag|vector databases|langchain|langgraph|prompt engineering|pytorch)\b/.test(reqText)) return "ai_agents";
  if (/\b(kubernetes|terraform|helm|gitops|observability)\b/.test(reqText)) return "cloud_devops";
  if (/\b(react|vue\.js|angular|next\.js|web accessibility)\b/.test(reqText)) return "frontend";
  if (/\b(data pipelines|etl)\b/.test(reqText)) return "data_engineering";
  if (/\b(microservices|node\.js|fastapi|django|spring boot)\b/.test(reqText)) return "backend";
  return "fullstack";
};

/**
 * Analyzes and classifies sections of a job description (cached by SHA-256 hash).
 */
export const parseJobDescription = (jobTitle, jobDescription) => {
  if (!jobDescription || typeof jobDescription !== "string") {
    throw new Error("Job description text is required for analysis.");
  }

  const cachePayload = { jobTitle: (jobTitle || "").trim(), jobDescription: jobDescription.trim() };
  const cached = jdParseCache.get("jd", cachePayload);
  if (cached) {
    return cached;
  }

  const lines = cleanLines(jobDescription);

  let currentSection = "general"; // 'requirements' | 'preferred' | 'responsibilities' | 'general'
  const sectionText = {
    requirements: [],
    preferred: [],
    responsibilities: [],
    general: [],
  };

  const REQ_HEADERS = /^(?:requirements|must[\s-]have|what you(?:'ll)? bring|qualifications|basic qualifications|minimum qualifications|core skills|required skills|technical skills|you have)/i;
  const PREF_HEADERS = /^(?:preferred|nice[\s-]to[\s-]have|bonus|plus|preferred qualifications|good to have|desired skills|optional|would be a plus)/i;
  const RESP_HEADERS = /^(?:responsibilities|what you(?:'ll)? do|role overview|the role|key duties|what you will be doing|about the role)/i;

  for (const line of lines) {
    const headerClean = line.replace(/^[^a-zA-Z0-9]+/, "").trim();

    if (REQ_HEADERS.test(headerClean) && headerClean.length < 80) {
      currentSection = "requirements";
      continue;
    }
    if (PREF_HEADERS.test(headerClean) && headerClean.length < 80) {
      currentSection = "preferred";
      continue;
    }
    if (RESP_HEADERS.test(headerClean) && headerClean.length < 80) {
      currentSection = "responsibilities";
      continue;
    }

    sectionText[currentSection].push(line);
  }

  const reqFullText = sectionText.requirements.join(" ") || sectionText.general.join(" ");
  const prefFullText = sectionText.preferred.join(" ");
  const allText = jobDescription;

  const requiredSkillsSet = new Set();
  const preferredSkillsSet = new Set();

  for (const skill of SKILL_TAXONOMY) {
    const matchedInReq = skill.patterns.some((p) => p.test(reqFullText));
    const matchedInPref = skill.patterns.some((p) => p.test(prefFullText));
    const matchedAnywhere = skill.patterns.some((p) => p.test(allText));

    if (matchedInReq) {
      requiredSkillsSet.add(skill.name);
    } else if (matchedInPref) {
      preferredSkillsSet.add(skill.name);
    } else if (matchedAnywhere) {
      requiredSkillsSet.add(skill.name);
    }
  }

  // Extract key responsibilities (bullet points or action lines)
  const rawRespLines =
    sectionText.responsibilities.length > 0
      ? sectionText.responsibilities
      : lines.filter(
          (l) =>
            /^[-*•·]/.test(l) ||
            /^(?:design|build|lead|architect|maintain|collaborate|implement|develop|automate|write|test|deploy)\b/i.test(
              l
            )
        );

  const responsibilities = rawRespLines
    .map((l) => l.replace(/^[-*•·\d.]+\s*/, "").trim())
    .filter((l) => l.length >= 15)
    .slice(0, 10);

  // Fallback: If no skills matched taxonomy, extract prominent capitalized technical terms
  if (requiredSkillsSet.size === 0 && preferredSkillsSet.size === 0) {
    const techWords = allText.match(/\b[A-Z][a-zA-Z0-9+#.]{1,15}\b/g) || [];
    const filtered = [...new Set(techWords)].filter(
      (w) =>
        !["The", "We", "You", "Our", "And", "With", "For", "Role", "Team", "Job", "Must", "Will"].includes(
          w
        )
    );
    filtered.slice(0, 6).forEach((w) => requiredSkillsSet.add(w));
  }

  const requiredSkills = Array.from(requiredSkillsSet);
  const preferredSkills = Array.from(preferredSkillsSet);
  const allSkills = [...requiredSkills, ...preferredSkills];
  const requiredYears = extractRequiredYears(jobDescription);
  const seniority = detectTitleSeniority(jobTitle);
  const roleDomain = detectRoleDomain(jobTitle, requiredSkills);

  const parsed = {
    jobTitle: jobTitle.trim(),
    requiredSkills,
    preferredSkills,
    responsibilities,
    requiredYears,
    seniority,
    roleDomain,
  };

  return jdParseCache.set("jd", cachePayload, parsed);
};

/**
 * Evaluates JD Red Flags & Fit Reality Check comparing the JD against the candidate's profile.
 *
 * @param {object} params
 * @param {object} params.parsedJob - Output of parseJobDescription
 * @param {number} params.candidateYears - Candidate's years of experience
 * @param {number} params.matchScore - Calculated 0-100 match score
 * @param {number} params.highPriorityGapCount - Number of HIGH priority missing required skills
 * @returns {object} { verdict, verdictLabel, summary, requiredYears, candidateYears, redFlags[] }
 */
export const evaluateJdRealityCheck = ({
  parsedJob,
  candidateYears = 0,
  matchScore = 0,
  highPriorityGapCount = 0,
}) => {
  const redFlags = [];
  const lowerJd = (parsedJob.jobTitle || "").toLowerCase();
  const reqYears = parsedJob.requiredYears?.min ?? null;
  const seniority = parsedJob.seniority || { level: "mid", label: "Mid-Level", typicalMaxYears: 7 };

  // 1. Title vs. requested years mismatch (e.g. "Junior" asking for 5+ yrs)
  if (reqYears !== null && (seniority.level === "entry" || seniority.level === "junior") && reqYears > seniority.typicalMaxYears) {
    redFlags.push({
      severity: "HIGH",
      code: "TITLE_EXPERIENCE_MISMATCH",
      title: `Title says "${seniority.label}", but JD asks for ${reqYears}+ years`,
      detail: `This listing may be mislabeled or seeking a mid/senior engineer at a junior title.`,
    });
  }

  // 2. Candidate years vs. JD requested years gap
  if (reqYears !== null && candidateYears + 2 < reqYears) {
    redFlags.push({
      severity: "MEDIUM",
      code: "EXPERIENCE_GAP",
      title: `Experience requirement gap (${candidateYears} yrs vs. ${reqYears}+ yrs requested)`,
      detail: `You are ${reqYears - candidateYears} years below the stated minimum. Emphasize high-impact projects and transferable scope if applying.`,
    });
  }

  // 3. Tech-stack sprawl ("unicorn" JD)
  const totalSkills =
    (parsedJob.requiredSkills?.length || 0) + (parsedJob.preferredSkills?.length || 0);
  if (parsedJob.requiredSkills?.length >= 12) {
    redFlags.push({
      severity: "MEDIUM",
      code: "UNICORN_STACK_SPRAWL",
      title: `Unusually broad required stack (${parsedJob.requiredSkills.length} required skills)`,
      detail: `JDs listing 12+ mandatory skills often combine multiple roles. Prioritize the core 5–6 skills in your tailoring and interviews.`,
    });
  }

  // 4. Broad multi-domain conflict check (e.g., asking for deep Frontend + DevOps + ML/AI + QA all at once)
  const distinctDomains = new Set();
  const skillNames = [...(parsedJob.requiredSkills || [])].map((s) => s.toLowerCase());
  if (skillNames.some((s) => ["react", "vue.js", "angular", "next.js"].includes(s))) distinctDomains.add("Frontend");
  if (skillNames.some((s) => ["kubernetes", "terraform", "helm / gitops"].includes(s))) distinctDomains.add("DevOps/Infra");
  if (skillNames.some((s) => ["pytorch / tensorflow", "ai agents", "rag", "data pipelines & etl"].includes(s))) distinctDomains.add("AI/Data");
  if (skillNames.some((s) => ["selenium", "playwright", "mobile testing (appium)"].includes(s))) distinctDomains.add("QA Automation");
  if (distinctDomains.size >= 3 && !lowerJd.includes("founding")) {
    redFlags.push({
      severity: "LOW",
      code: "MULTI_ROLE_EXPECTATIONS",
      title: `Combines ${distinctDomains.size} distinct disciplines (${Array.from(distinctDomains).join(", ")})`,
      detail: `Clarify day-to-day focus during the recruiter screen so you know which skills actually matter.`,
    });
  }

  // 5. Determine overall fit verdict
  let verdict = "UPSKILL_FIRST";
  let verdictLabel = "Upskill 3–4 Weeks First";
  let summary = `With a ${matchScore}% match and ${highPriorityGapCount} high-priority gap(s), completing targeted roadmap milestones and a proof-of-work project will materially raise your callback odds.`;

  if (matchScore >= 75 && highPriorityGapCount <= 1) {
    verdict = "APPLY_NOW";
    verdictLabel = "Apply Now";
    summary = `Strong baseline fit (${matchScore}% match). Tailor your resume bullets to highlight verified skills and submit your application.`;
  } else if (matchScore >= 48 || highPriorityGapCount <= 3) {
    verdict = "TAILOR_AND_APPLY";
    verdictLabel = "Tailor & Apply";
    summary = `Competitive fit (${matchScore}% match) with ${highPriorityGapCount} high-priority gap(s). Tailor your resume honestly for the JD keywords and prep a concise story around the remaining gaps.`;
  }

  if (totalSkills === 0) {
    redFlags.push({
      severity: "LOW",
      code: "VAGUE_JD",
      title: "Job description lacks concrete technical requirements",
      detail: "Add or paste the full requirements section for a sharper gap analysis.",
    });
  }

  return {
    verdict,
    verdictLabel,
    summary,
    roleDomain: parsedJob.roleDomain,
    seniorityLabel: seniority.label,
    requiredYears: reqYears,
    candidateYears,
    redFlags,
  };
};
