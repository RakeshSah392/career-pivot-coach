/**
 * hrChecks.js
 *
 * Commercial-grade, 100% deterministic HR / Jobscan / Resume Worded screening checks:
 *  - Required (2x) vs Preferred (1x) keyword weighting
 *  - Keyword placement / anti-stuffing proof check (Skills-only vs Experience/Projects)
 *  - Exact Target Job Title match
 *  - Experience years alignment (JD requested vs resume dates/statements)
 *  - Writing quality (first-person pronouns, clichés, repeated verbs, >30-word bullets)
 *  - Clear HR Shortlist Verdict band
 */

const FIRST_PERSON_REGEX = /\b(i|me|my|mine|myself|we|our|ours)\b/gi;

const CLICHE_PHRASES = [
  "hardworking",
  "hard-working",
  "team player",
  "go-getter",
  "self-starter",
  "fast learner",
  "quick learner",
  "detail-oriented",
  "results-driven",
  "passionate about",
  "synergy",
  "think outside the box",
  "dynamic individual",
  "seeking a challenging",
  "looking for an opportunity",
];

const CURRENT_YEAR = 2026;

/**
 * Weights required skills 2x and preferred skills 1x (matches real HR priority).
 */
export const evaluateWeightedKeywords = ({
  textLower = "",
  requiredTerms = [],
  preferredTerms = [],
  matchesTerm,
}) => {
  const seen = new Set();
  const req = [];
  const pref = [];

  for (const t of requiredTerms) {
    const k = String(t || "").trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    req.push(String(t).trim());
  }
  for (const t of preferredTerms) {
    const k = String(t || "").trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    pref.push(String(t).trim());
  }

  const matchedRequired = [];
  const missingRequired = [];
  for (const term of req) {
    if (matchesTerm(textLower, term)) matchedRequired.push(term);
    else missingRequired.push(term);
  }

  const matchedPreferred = [];
  const missingPreferred = [];
  for (const term of pref) {
    if (matchesTerm(textLower, term)) matchedPreferred.push(term);
    else missingPreferred.push(term);
  }

  const totalWeight = req.length * 2 + pref.length;
  const earnedWeight = matchedRequired.length * 2 + matchedPreferred.length;
  const exactKeywords =
    totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  return {
    exactKeywords,
    matchedRequired,
    missingRequired,
    matchedPreferred,
    missingPreferred,
    matchedKeywords: [...matchedRequired, ...matchedPreferred],
    missingKeywords: [...missingRequired, ...missingPreferred],
    totalTerms: req.length + pref.length,
    totalWeight,
    earnedWeight,
  };
};

/**
 * Anti-stuffing / Proof-of-Use check: verifies whether matched keywords appear
 * inside real Experience / Internship / Project / Summary text (strong proof)
 * vs. sitting alone in a SKILLS list (weak proof).
 */
export const evaluateKeywordPlacement = ({
  sections = [],
  matchedKeywords = [],
  matchesTerm,
}) => {
  const proofTextLower = sections
    .filter((s) =>
      ["experience", "internships", "projects", "summary", "achievements"].includes(s.canonicalType)
    )
    .map((s) => s.originalText || "")
    .join("\n")
    .toLowerCase();

  const provenInExperience = [];
  const skillsListOnly = [];

  for (const kw of matchedKeywords) {
    if (proofTextLower && matchesTerm(proofTextLower, kw)) {
      provenInExperience.push(kw);
    } else {
      skillsListOnly.push(kw);
    }
  }

  const proofRate =
    matchedKeywords.length > 0
      ? Math.round((provenInExperience.length / matchedKeywords.length) * 100)
      : 0;

  return {
    provenInExperience,
    skillsListOnly,
    proofRate,
  };
};

/**
 * Checks whether the target job title (or its core role words) appear clearly
 * in the resume's Header / Summary / Experience — a top Jobscan check.
 */
export const checkJobTitleMatch = ({ sections = [], targetRole = "" }) => {
  const cleanRole = String(targetRole || "").trim();
  if (!cleanRole) {
    return { checked: false, matched: true, label: "No target title specified" };
  }

  const topText = sections
    .filter((s) => ["header", "summary", "experience", "internships"].includes(s.canonicalType))
    .map((s) => s.originalText || "")
    .join(" ")
    .toLowerCase();

  const roleLower = cleanRole.toLowerCase();
  if (topText.includes(roleLower)) {
    return {
      checked: true,
      matched: true,
      label: `Exact title "${cleanRole}" found in top sections.`,
    };
  }

  const meaningful = roleLower
    .replace(/[^a-z0-9\s/-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !["senior", "junior", "lead", "staff", "mid", "level", "the", "and"].includes(w));

  const hits = meaningful.filter((w) => topText.includes(w));
  const matched = meaningful.length > 0 && hits.length >= Math.ceil(meaningful.length * 0.6);

  return {
    checked: true,
    matched,
    label: matched
      ? `Core title terms (${hits.join(", ")}) found in your Header/Summary.`
      : `Target title "${cleanRole}" isn't clearly echoed in your Summary or Experience.`,
  };
};

/**
 * Compares years requested in the JD against years stated or inferred from
 * Experience / Internship date ranges in the resume.
 */
export const checkExperienceYears = ({ resumeText = "", jobDescription = "" }) => {
  const jdReqMatch = String(jobDescription || "").match(
    /\b(\d{1,2})\s*(?:\+|plus)?\s*years?(?:\s+of)?(?:\s+\w+){0,3}\s+experience\b/i
  );
  const requiredYears = jdReqMatch ? Math.min(20, parseInt(jdReqMatch[1], 10)) : null;

  // Estimate candidate years from explicit "X years" statement OR earliest-to-latest work year
  const explicitMatch = String(resumeText || "").match(
    /\b(\d{1,2})\+?\s*years?(?:\s+of)?\s+(?:\w+\s+){0,2}experience\b/i
  );
  let estimatedYears = explicitMatch ? Math.min(30, parseInt(explicitMatch[1], 10)) : null;

  if (estimatedYears === null) {
    const rangeMatches = [
      ...String(resumeText || "").matchAll(
        /\b((?:19|20)\d{2})\s*[-–—to]+\s*((?:19|20)\d{2}|present|current|now)\b/gi
      ),
    ];
    if (rangeMatches.length > 0) {
      let total = 0;
      for (const m of rangeMatches) {
        const start = parseInt(m[1], 10);
        const endRaw = String(m[2]).toLowerCase();
        const end = /present|current|now/.test(endRaw) ? CURRENT_YEAR : parseInt(endRaw, 10);
        if (end >= start && end - start <= 20) {
          total += Math.max(0.5, end - start);
        }
      }
      if (total > 0) estimatedYears = Number(Math.min(30, total).toFixed(1));
    }
  }

  if (requiredYears === null) {
    return {
      checked: false,
      requiredYears: null,
      estimatedYears,
      passed: true,
      detail:
        estimatedYears !== null
          ? `~${estimatedYears} yrs detected on resume (no minimum stated in JD).`
          : "No minimum experience requirement specified.",
    };
  }

  if (estimatedYears === null) {
    return {
      checked: true,
      requiredYears,
      estimatedYears: null,
      passed: false,
      detail: `JD asks for ${requiredYears}+ yrs — add clear employment dates (e.g. 2022 - Present) so HR verifies it quickly.`,
    };
  }

  const passed = estimatedYears >= requiredYears;
  return {
    checked: true,
    requiredYears,
    estimatedYears,
    passed,
    detail: passed
      ? `Meets JD bar (~${estimatedYears} yrs vs ${requiredYears}+ required).`
      : `Gap: JD asks for ${requiredYears}+ yrs (~${estimatedYears} yrs detected on resume).`,
  };
};

/**
 * Checks HR writing quality: first-person pronouns, clichés, repeated verbs,
 * and overly long bullets (>30 words) that hurt 6-second recruiter skimming.
 */
export const checkWritingQuality = ({ resumeText = "", bulletLines = [] }) => {
  const pronounMatches = String(resumeText || "").match(FIRST_PERSON_REGEX) || [];
  const firstPersonCount = pronounMatches.length;

  const lower = String(resumeText || "").toLowerCase();
  const clichesFound = CLICHE_PHRASES.filter((p) => lower.includes(p));

  const verbCounts = new Map();
  const longBullets = [];
  for (const b of bulletLines) {
    const words = String(b.text || "").split(/\s+/).filter(Boolean);
    if (words.length > 32) {
      longBullets.push(b.text.slice(0, 72) + "…");
    }
    const first = (words[0] || "").toLowerCase().replace(/[^a-z]/g, "");
    if (first.length >= 3) {
      verbCounts.set(first, (verbCounts.get(first) || 0) + 1);
    }
  }

  const repeatedVerbs = [...verbCounts.entries()]
    .filter(([, count]) => count >= 3)
    .map(([verb, count]) => `${verb} (${count}×)`);

  return {
    firstPersonCount,
    clichesFound,
    repeatedVerbs,
    longBulletCount: longBullets.length,
    longBullets: longBullets.slice(0, 3),
    cleanWriting:
      firstPersonCount === 0 &&
      clichesFound.length === 0 &&
      repeatedVerbs.length === 0 &&
      longBullets.length === 0,
  };
};

/**
 * Produces a realistic HR shortlist verdict band alongside the numeric score.
 */
export const getHrVerdict = ({ overallScore = 0, exactKeywords = 0, hasRoleOrJd = true }) => {
  if (hasRoleOrJd && exactKeywords < 15) {
    return {
      hrVerdict: "LOW_MATCH",
      hrVerdictLabel: "Low Match — Wrong Role Focus",
      hrVerdictReason:
        "Very few role-specific keywords were found. Recruiters filtering for this role would likely pass unless you tailor skills and projects.",
    };
  }
  if (overallScore >= 85) {
    return {
      hrVerdict: "STRONG_SHORTLIST",
      hrVerdictLabel: "Strong Shortlist",
      hrVerdictReason:
        "Strong alignment across required keywords, measurable impact, and clean ATS formatting.",
    };
  }
  if (overallScore >= 70) {
    return {
      hrVerdict: "COMPETITIVE",
      hrVerdictLabel: "Competitive — Tailor Minor Gaps",
      hrVerdictReason:
        "Good foundation that clears most initial screens. Closing the top 2–3 listed fixes can push you into the shortlist band.",
    };
  }
  if (overallScore >= 50) {
    return {
      hrVerdict: "NEEDS_TAILORING",
      hrVerdictLabel: "Likely Filtered — Close Key Gaps",
      hrVerdictReason:
        "Missing important must-have keywords or quantified outcomes that automated screens and recruiters look for first.",
    };
  }
  return {
    hrVerdict: "LOW_MATCH",
    hrVerdictLabel: "Low Match — Major Tailoring Needed",
    hrVerdictReason:
      "Significant gaps across required keywords, structure, or bullet proof. Follow the line-by-line fixes before applying.",
  };
};

/**
 * Deterministic Employer Knockout Rules Simulator.
 * Checks common Workday / Greenhouse / Lever screening gates automatically from
 * the JD + resume text (and optional recruiter-filter overrides passed by user).
 */
export const evaluateKnockoutRules = ({
  resumeText = "",
  jobDescription = "",
  hrAudit = null,
  hasJd = false,
}) => {
  const rText = String(resumeText || "");
  const rLow = rText.toLowerCase();
  const jdText = String(jobDescription || "");
  const jdLow = jdText.toLowerCase();
  const checks = [];

  // 1. Minimum experience years gate
  const exp = hrAudit?.experienceCheck;
  if (exp?.checked) {
    checks.push({
      label: "Minimum Experience Years",
      status: exp.passed ? "PASS" : "RISK",
      detail: exp.detail,
    });
  } else {
    checks.push({
      label: "Experience Dates Readable",
      status: exp?.estimatedYears !== null ? "PASS" : "WARN",
      detail:
        exp?.estimatedYears !== null
          ? `~${exp.estimatedYears} yrs detected from resume dates.`
          : "Add clear dates (e.g. 2022 - Present) so HR screens verify tenure.",
    });
  }

  // 2. Degree / Education gate
  const jdNeedsDegree = /\b(bachelor|b\.?tech|b\.?s\.?|b\.?e\.?|master|m\.?tech|m\.?s\.?|degree\s+in|computer\s+science\s+degree)\b/i.test(jdLow);
  const resumeHasDegree = /\b(bachelor|b\.?tech|b\.?s\.?|b\.?e\.?|b\.?c\.?a|master|m\.?tech|m\.?s\.?|m\.?c\.?a|ph\.?d|diploma|university|college|institute)\b/i.test(rLow);
  if (hasJd && jdNeedsDegree) {
    checks.push({
      label: "Education / Degree Gate",
      status: resumeHasDegree ? "PASS" : "RISK",
      detail: resumeHasDegree
        ? "Degree/education qualification detected on resume."
        : "JD references a degree — ensure your EDUCATION section states it clearly.",
    });
  } else {
    checks.push({
      label: "Education Section Check",
      status: resumeHasDegree ? "PASS" : "WARN",
      detail: resumeHasDegree
        ? "Education credentials found."
        : "No degree/university keywords detected.",
    });
  }

  // 3. Must-have skill knockout (<50% required skills = high auto-reject risk)
  const reqMatched = hrAudit?.requiredMatched?.length ?? 0;
  const reqMissing = hrAudit?.requiredMissing?.length ?? 0;
  const reqTotal = reqMatched + reqMissing;
  if (reqTotal > 0) {
    const ratio = reqMatched / reqTotal;
    checks.push({
      label: "Must-Have Skills Cutoff",
      status: ratio >= 0.75 ? "PASS" : ratio >= 0.5 ? "WARN" : "RISK",
      detail:
        ratio >= 0.75
          ? `Strong core fit: ${reqMatched}/${reqTotal} must-have skills matched.`
          : `Auto-filter risk: only ${reqMatched}/${reqTotal} must-have skills found (missing: ${hrAudit.requiredMissing.slice(0, 4).join(", ")}).`,
    });
  }

  // 4. Work authorization / Sponsorship / Relocation check (transparent reminder)
  const authMatch = jdText.match(
    /\b(no\s+sponsorship|unable\s+to\s+sponsor|us\s+citizen|authorized\s+to\s+work|security\s+clearance|on[- ]?site\s+(?:only|in\s+[A-Z][a-z]+)|relocation\s+required)\b/i
  );
  if (hasJd && authMatch) {
    checks.push({
      label: "Work Auth / Location Gate",
      status: "WARN",
      detail: `JD states "${authMatch[0]}" — HR will verify this via application knockout questions.`,
    });
  }

  // 5. Certification gate (if JD explicitly asks for a certification)
  const certMatch = jdText.match(
    /\b(aws\s+certified|ckad?|ckss?|pmp|cissp|azure\s+(?:fundamentals|administrator)|istqb|gcp\s+certified|scrum\s+master)\b/i
  );
  if (hasJd && certMatch) {
    const hasCert = rLow.includes(certMatch[0].toLowerCase());
    checks.push({
      label: "Certification Gate",
      status: hasCert ? "PASS" : "WARN",
      detail: hasCert
        ? `Matched requested certification: ${certMatch[0]}.`
        : `JD mentions "${certMatch[0]}" — list it under CERTIFICATIONS if you hold it.`,
    });
  }

  return checks;
};
