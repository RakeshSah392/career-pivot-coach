/**
 * lineFixAdvisor.js
 *
 * Produces exact, read-only, line-by-line and word-by-word improvement suggestions
 * for any resume. Every suggestion points to the EXACT line or word currently in
 * the user's resume that hurts their ATS score and provides 2–3 ready-to-copy
 * replacement options (ZERO fabricated metrics, ZERO `[X%]` placeholders).
 */

const PLACEHOLDER_GLOBAL = /\[(?:X%|N\s+users?|X\s*(?:ms|min|hours?|days?)|your\s+metric|metric|amount)[^\]]*\]/gi;

const WEAK_OPENER_RULES = [
  { regex: /^(worked\s+on)\b/i, hint: "too vague — recruiters can't tell what you actually owned" },
  { regex: /^(helped\s+(?:with|to|in)?)\b/i, hint: "sounds passive — highlight your direct contribution" },
  { regex: /^(assisted\s+(?:with|in|with\s+the)?)\b/i, hint: "sounds supporting rather than ownership-driven" },
  { regex: /^(responsible\s+for)\b/i, hint: "reads like a job description instead of an achievement" },
  { regex: /^(involved\s+in)\b/i, hint: "too generic — ATS & recruiters prefer active engineering verbs" },
  { regex: /^(was\s+part\s+of)\b/i, hint: "hides your individual role on the team" },
  { regex: /^(tasked\s+with)\b/i, hint: "sounds assigned rather than delivered" },
  { regex: /^(handled)\b/i, hint: "weak generic verb — name the technical action" },
  { regex: /^(did)\b/i, hint: "informal filler verb" },
  { regex: /^(made)\b/i, hint: "too basic — use Built, Designed, or Engineered" },
  { regex: /^(used)\b/i, hint: "leads with the tool instead of what you accomplished" },
  { regex: /^(worked\s+with)\b/i, hint: "too passive — show what you built using that tool" },
  { regex: /^(supported)\b/i, hint: "vague unless paired with what improved" },
  { regex: /^(learned)\b/i, hint: "focus on what you applied or delivered, not just studied" },
  { regex: /^(familiar\s+with)\b/i, hint: "weak confidence signal for ATS & recruiters" },
];

const SUMMARY_FILLER_REGEX =
  /\b(hardworking|hard-working|seeking\s+a\s+challenging|looking\s+for\s+an?\s+opportunity|self-motivated|team\s+player|go-getter|passionate\s+about\s+learning|dynamic\s+individual)\b/i;

const OFF_TOPIC_SOFTWARE_TERMS = new Set([
  "photoshop",
  "ms paint",
  "tally",
  "cash handling",
  "data entry",
  "typing",
  "coreldraw",
  "powerpoint",
  "microsoft word",
  "ms word",
  "excel basics",
]);

const ACTION_VERBS_SET = new Set([
  "architected", "automated", "built", "configured", "created", "cut", "delivered",
  "deployed", "designed", "developed", "diagnosed", "drove", "eliminated", "engineered",
  "established", "expanded", "implemented", "improved", "increased", "integrated",
  "launched", "led", "maintained", "migrated", "optimized", "orchestrated", "reduced",
  "refactored", "resolved", "scaled", "shipped", "simplified", "standardized", "streamlined",
  "tested", "validated", "wrote", "mentored", "collaborated", "accelerated",
]);

const QUANT_REGEX =
  /(?:\b\d+(?:\.\d+)?%|\$\s*\d+|\b\d+(?:,\d{3})+\+?|\b\d+\s*(?:ms|s|sec|seconds?|min|minutes?|hrs?|hours?|days?|weeks?|x|×|users?|requests?|rps|qps|k|m|gb|mb|tb|endpoints?|tests?|specs?|pipelines?|services?|pods?|nodes?|bugs?|defects?)\b)/i;

const trimClause = (text = "") =>
  String(text || "")
    .trim()
    .replace(/\.+$/, "")
    .replace(/^(?:[-*•·▪◦–—]|\d+[.)])\s+/, "")
    .trim();

const lowerFirstIfWord = (str = "") => {
  if (!str) return "";
  // Preserve acronyms (REST, API, JWT, UI, SQL, AWS, CI/CD) and proper names (React, Node.js, MongoDB)
  const firstToken = str.split(/\s+/)[0] || "";
  if (
    firstToken === firstToken.toUpperCase() ||
    /[A-Z].*[A-Z]/.test(firstToken) ||
    /^(?:React|Node|Next|Express|MongoDB|PostgreSQL|Redis|Docker|Kubernetes|TypeScript|JavaScript|Python|Java|Go|GitHub|GitLab|AWS|Azure|GCP|Playwright|Jest|Kafka|GraphQL|Linux|Tailwind|Prisma|Firebase|Supabase)/.test(
      firstToken
    )
  ) {
    return str;
  }
  return str.charAt(0).toLowerCase() + str.slice(1);
};

/**
 * Pick 3 contextually accurate engineering action verbs based on bullet content.
 */
const pickContextualVerbs = (text = "") => {
  const t = text.toLowerCase();
  if (/\b(test|qa|playwright|jest|cypress|spec|automation|coverage|verify|validat)\b/.test(t)) {
    return ["Automated", "Validated", "Engineered"];
  }
  if (/\b(bug|fix|issue|error|crash|incident|outage|debug|resolve)\b/.test(t)) {
    return ["Resolved", "Diagnosed", "Eliminated"];
  }
  if (/\b(slow|perf|latency|speed|cache|redis|index|query|optimi|bundle)\b/.test(t)) {
    return ["Optimized", "Accelerated", "Streamlined"];
  }
  if (/\b(docker|ci\/cd|pipeline|deploy|kubernetes|aws|cloud|terraform|infra|release)\b/.test(t)) {
    return ["Deployed", "Automated", "Configured"];
  }
  if (/\b(ui|frontend|react|next|page|screen|component|dashboard|css|tailwind)\b/.test(t)) {
    return ["Developed", "Designed", "Shipped"];
  }
  if (/\b(api|backend|server|node|express|database|mongo|postgres|sql|endpoint|auth|jwt)\b/.test(t)) {
    return ["Engineered", "Built", "Implemented"];
  }
  return ["Built", "Developed", "Delivered"];
};

const pickJdSkillForBullet = (bulletText = "", missingKeywords = []) => {
  if (!missingKeywords.length) return null;
  const lower = bulletText.toLowerCase();
  for (const kw of missingKeywords) {
    const kl = kw.toLowerCase();
    if (/\b(api|backend|node|express|server|mongo|sql|db)\b/.test(lower) && /redis|postgres|docker|jest|typescript|graphql|kafka|rest|ci\/cd/i.test(kl)) {
      return kw;
    }
    if (/\b(ui|react|frontend|component|dashboard|web)\b/.test(lower) && /typescript|next\.?js|tailwind|playwright|jest|redux|accessibility/i.test(kl)) {
      return kw;
    }
  }
  return missingKeywords[0];
};

const formatSkillsGrouped = (skillsList = []) => {
  const groups = {
    "Languages": [],
    "Frontend": [],
    "Backend & APIs": [],
    "Databases & Cache": [],
    "DevOps & Testing": [],
    "Other": [],
  };

  for (const raw of skillsList) {
    const s = raw.trim();
    if (!s) continue;
    const l = s.toLowerCase();
    if (/^(javascript|typescript|python|java|go|golang|c\+\+|c#|rust|php|ruby|sql|html|css)$/.test(l)) {
      groups["Languages"].push(s);
    } else if (/react|next\.?js|vue|angular|tailwind|redux|webpack|vite|ui|sass/.test(l)) {
      groups["Frontend"].push(s);
    } else if (/node|express|django|flask|fastapi|spring|rest|graphql|api|jwt|kafka|microservice/.test(l)) {
      groups["Backend & APIs"].push(s);
    } else if (/mongo|postgres|mysql|redis|sqlite|dynamo|prisma|firebase|supabase|elastic|database/.test(l)) {
      groups["Databases & Cache"].push(s);
    } else if (/docker|kubernetes|k8s|ci\/cd|github actions|jenkins|aws|azure|gcp|terraform|git|linux|jest|playwright|cypress|testing/.test(l)) {
      groups["DevOps & Testing"].push(s);
    } else {
      groups["Other"].push(s);
    }
  }

  return Object.entries(groups)
    .filter(([, arr]) => arr.length > 0)
    .map(([k, arr]) => `${k}: ${arr.join(", ")}`)
    .join(" | ");
};

const uniqueStrings = (arr = []) => {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const s = String(item || "").trim();
    if (!s) continue;
    const key = s.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(s);
    }
  }
  return out;
};

/**
 * Generates exact line/word-level negative-impact fixes with 2–3 copy-ready options each.
 */
export const buildLineFixes = ({
  sections = [],
  contact = {},
  bulletLines = [],
  targetRole = "",
  missingKeywords = [],
  hasSummary = false,
  hasSkillsSection = false,
  hasExpSection = false,
  hasEduSection = false,
  hasJd = false,
}) => {
  const fixes = [];
  const usedOriginals = new Set();
  const roleLabel = targetRole.trim() || "your target role";

  const pushFix = (fix) => {
    const norm = `${fix.section}::${fix.originalText}`.toLowerCase();
    if (usedOriginals.has(norm)) return;
    usedOriginals.add(norm);
    fixes.push({
      id: `fix_${fixes.length + 1}`,
      ...fix,
      // Guarantee 2–3 clean, non-empty replacements without literal [X%] placeholders
      replacements: (fix.replacements || [])
        .map((r) => ({
          label: r.label,
          text: String(r.text || "").replace(PLACEHOLDER_GLOBAL, "").replace(/\s{2,}/g, " ").trim(),
        }))
        .filter((r) => r.text.length > 0)
        .slice(0, 3),
    });
  };

  // ── 1. Unfilled placeholders ([X%], [metric], etc.) — highest priority quick fix ──
  for (const sec of sections) {
    for (const line of sec.lines || []) {
      const match = line.match(PLACEHOLDER_GLOBAL);
      if (!match) continue;
      const cleaned = trimClause(line);
      const token = match[0];
      const stripped = cleaned
        .replace(/\(\s*\[[^\]]+\]\s*\)/g, "")
        .replace(PLACEHOLDER_GLOBAL, "")
        .replace(/\s{2,}/g, " ")
        .replace(/[,;:\s]+$/, "")
        .trim();

      pushFix({
        kind: "quick_fix",
        section: sec.heading,
        issueLabel: "Unfilled placeholder",
        severity: "high",
        originalText: cleaned,
        highlightWord: token,
        whyItHurts: `ATS parsers and recruiters penalize unfilled bracket text like "${token}" — it looks unfinished.`,
        replacements: [
          {
            label: "Clean & truthful (no placeholder)",
            text: `${stripped}.`,
          },
          {
            label: "Outcome-focused phrasing",
            text: `${stripped}, improving reliability and delivery consistency across production workflows.`,
          },
          {
            label: "Impact-focused phrasing (add your real # after copying)",
            text: `${stripped}, serving active users with faster turnaround and fewer manual steps.`,
          },
        ],
      });
      if (fixes.length >= 4) break;
    }
  }

  // ── 2. Skills section: missing JD keywords & off-topic words ──
  const skillsSection = sections.find((s) => s.canonicalType === "skills");
  if (skillsSection && skillsSection.lines.length > 0) {
    const rawSkillsLine = skillsSection.lines.join(", ").replace(/\s*,\s*,/g, ",").trim();
    const currentSkills = uniqueStrings(
      rawSkillsLine
        .split(/[,|•·;\n]+/)
        .map((s) => s.replace(/^[A-Za-z &/]+:\s*/, "").trim())
        .filter((s) => s.length >= 2)
    );

    const isTechRole = /developer|engineer|fullstack|full-stack|backend|frontend|mern|devops|cloud|data|qa|sdet|ai|ml|architect/i.test(
      `${targetRole} ${rawSkillsLine}`
    );
    const offTopicFound = isTechRole
      ? currentSkills.filter((s) => OFF_TOPIC_SOFTWARE_TERMS.has(s.toLowerCase()))
      : [];

    if (offTopicFound.length > 0) {
      const keptSkills = currentSkills.filter((s) => !OFF_TOPIC_SOFTWARE_TERMS.has(s.toLowerCase()));
      const topAdd = missingKeywords.slice(0, 3);
      pushFix({
        kind: "keyword",
        section: skillsSection.heading,
        issueLabel: "Off-topic skill",
        severity: "medium",
        originalText: rawSkillsLine,
        highlightWord: offTopicFound[0],
        whyItHurts: `"${offTopicFound.join(", ")}" doesn't match ${roleLabel} requirements and dilutes your keyword relevance.`,
        replacements: [
          {
            label: "Remove off-topic skill(s)",
            text: keptSkills.join(", "),
          },
          {
            label: topAdd.length > 0 ? `Swap with top JD terms (${topAdd.join(", ")})` : "Cleaner ATS-grouped format",
            text:
              topAdd.length > 0
                ? uniqueStrings([...keptSkills, ...topAdd]).join(", ")
                : formatSkillsGrouped(keptSkills),
          },
          {
            label: "ATS-grouped format",
            text: formatSkillsGrouped(topAdd.length > 0 ? uniqueStrings([...keptSkills, ...topAdd]) : keptSkills),
          },
        ],
      });
    }

    if (hasJd && missingKeywords.length > 0) {
      const cleanedBase = isTechRole
        ? currentSkills.filter((s) => !OFF_TOPIC_SOFTWARE_TERMS.has(s.toLowerCase()))
        : currentSkills;
      const top4 = missingKeywords.slice(0, 4);
      const allMissing = missingKeywords.slice(0, 8);
      const mergedTop4 = uniqueStrings([...cleanedBase, ...top4]);
      const mergedAll = uniqueStrings([...cleanedBase, ...allMissing]);

      pushFix({
        kind: "keyword",
        section: skillsSection.heading,
        issueLabel: `Missing ${missingKeywords.length} JD skill${missingKeywords.length === 1 ? "" : "s"}`,
        severity: "high",
        originalText: rawSkillsLine,
        highlightWord: "",
        whyItHurts: `Exact JD keyword matching is 35% of your score — add only the missing skills below that you genuinely know.`,
        replacements: [
          {
            label: `Add top ${top4.length} missing keywords`,
            text: mergedTop4.join(", "),
          },
          {
            label: "Grouped for recruiters & ATS",
            text: formatSkillsGrouped(mergedTop4),
          },
          {
            label: "Full JD-aligned list (trim any you don't know)",
            text: mergedAll.join(", "),
          },
        ],
      });
    }
  }

  // ── 3. Summary / Objective: filler words or missing target role / keywords ──
  const summarySection = sections.find((s) => s.canonicalType === "summary");
  if (summarySection && summarySection.lines.length > 0) {
    const rawSummary = summarySection.lines.join(" ").trim();
    const fillerMatch = rawSummary.match(SUMMARY_FILLER_REGEX);
    const missingRoleTerm =
      targetRole.trim().length >= 3 &&
      !rawSummary.toLowerCase().includes(targetRole.toLowerCase().split(/\s+/)[0]);
    const topMissing = missingKeywords.slice(0, 3);
    const summaryLacksJd = hasJd && topMissing.length > 0 && topMissing.some((k) => !rawSummary.toLowerCase().includes(k.toLowerCase()));

    if (fillerMatch || missingRoleTerm || summaryLacksJd) {
      const highlight = fillerMatch ? fillerMatch[0] : "";
      const coreSkillsText = topMissing.length > 0 ? topMissing.join(", ") : "scalable web applications";
      const whyParts = [];
      if (fillerMatch) whyParts.push(`generic phrase "${fillerMatch[0]}" adds zero searchable ATS value`);
      if (missingRoleTerm) whyParts.push(`it doesn't clearly mention "${targetRole}"`);
      if (summaryLacksJd && topMissing.length > 0) whyParts.push(`it misses top JD terms (${topMissing.slice(0, 2).join(", ")})`);

      pushFix({
        kind: "rewrite",
        section: summarySection.heading,
        issueLabel: fillerMatch ? "Generic phrasing" : "Weak role match",
        severity: "medium",
        originalText: rawSummary,
        highlightWord: highlight,
        whyItHurts: `Your opening lines are heavily weighted — ${whyParts.join(" and ")}.`,
        replacements: [
          {
            label: "Direct role-aligned opener",
            text: `${roleLabel} focused on building reliable, production-ready applications with strong hands-on alignment in ${coreSkillsText}.`,
          },
          {
            label: "Keep your tone + add JD focus",
            text: `${trimClause(rawSummary)}${topMissing.length > 0 ? `, with practical focus on ${topMissing.slice(0, 2).join(" and ")}` : ""}.`,
          },
          {
            label: "Concise 1-line punchy pitch",
            text: `${roleLabel} delivering clean architecture, automated quality, and maintainable systems using ${coreSkillsText}.`,
          },
        ],
      });
    }
  }

  // ── 4. Bullet-level fixes: weak verb openers & missing measurable impact ──
  let bulletFixCount = 0;
  for (const b of bulletLines) {
    if (bulletFixCount >= 5) break;
    const text = trimClause(b.text);
    if (!text || text.length < 18 || PLACEHOLDER_GLOBAL.test(text)) continue;

    const firstWord = (text.split(/\s+/)[0] || "").toLowerCase().replace(/[^a-z]/g, "");
    const weakRule = WEAK_OPENER_RULES.find((r) => r.regex.test(text));
    const isWeakVerb = Boolean(weakRule) || !ACTION_VERBS_SET.has(firstWord);
    const hasMetric = QUANT_REGEX.test(text);

    if (!isWeakVerb && hasMetric) continue;

    const verbs = pickContextualVerbs(text);
    const bodyAfterWeak = weakRule
      ? text.replace(weakRule.regex, "").trim()
      : text;
    const corePhrase = lowerFirstIfWord(bodyAfterWeak);
    const jdKw = hasJd ? pickJdSkillForBullet(text, missingKeywords) : null;

    let issueLabel = "No measurable result";
    let whyItHurts = "Bullets with real numbers (%, ms, users, requests, tests) score much higher under Impact.";
    let highlightWord = "";

    if (weakRule && !hasMetric) {
      highlightWord = (text.match(weakRule.regex) || [""])[0];
      issueLabel = "Weak opener + no metric";
      whyItHurts = `"${highlightWord}" is ${weakRule.hint}, and adding a real result boosts your Impact score.`;
    } else if (weakRule) {
      highlightWord = (text.match(weakRule.regex) || [""])[0];
      issueLabel = "Weak opener";
      whyItHurts = `"${highlightWord}" is ${weakRule.hint}. Start with a direct action verb instead.`;
    } else if (isWeakVerb && !hasMetric) {
      highlightWord = text.split(/\s+/)[0] || "";
      issueLabel = "Weak verb + no metric";
      whyItHurts = `Starting with "${highlightWord}" lowers your action-verb score, and there's no measurable outcome yet.`;
    }

    const opt1 = `${verbs[0]} ${corePhrase}, improving reliability and code maintainability.`;
    const opt2 =
      jdKw && !text.toLowerCase().includes(jdKw.toLowerCase())
        ? `${verbs[1]} ${corePhrase} with ${jdKw} practices to match ${roleLabel} needs.`
        : `${verbs[1]} ${corePhrase} from design through production deployment.`;
    const opt3 = `${verbs[2]} ${corePhrase}, reducing manual effort and speeding up team delivery.`;

    pushFix({
      kind: "rewrite",
      section: b.section,
      issueLabel,
      severity: !hasMetric && weakRule ? "high" : "medium",
      originalText: text,
      highlightWord,
      whyItHurts,
      replacements: [
        { label: `Start with "${verbs[0]}"`, text: opt1 },
        {
          label:
            jdKw && !text.toLowerCase().includes(jdKw.toLowerCase())
              ? `Weave in "${jdKw}"`
              : `Start with "${verbs[1]}"`,
          text: opt2,
        },
        { label: "Highlight team outcome (add your real #)", text: opt3 },
      ],
    });
    bulletFixCount += 1;
  }

  // ── 5. Quick header / missing-section fixes ──
  const headerSection = sections.find((s) => s.canonicalType === "header");
  if ((!contact.linkedin && !contact.github) || !contact.email || !contact.phone) {
    const missingContactParts = [
      !contact.email && "Email",
      !contact.phone && "Phone",
      !contact.linkedin && !contact.github && "LinkedIn or GitHub URL",
    ].filter(Boolean);
    const currentHeader = headerSection?.lines?.join(" | ") || "(Incomplete header)";
    const baseEmail = contact.email || "you@email.com";
    const basePhone = contact.phone || "+1 555-0100";

    pushFix({
      kind: "quick_fix",
      section: headerSection?.heading || "HEADER",
      issueLabel: `Missing ${missingContactParts[0]}`,
      severity: !contact.email ? "high" : "low",
      originalText: currentHeader,
      highlightWord: "",
      whyItHurts: `Recruiters and ATS parsers expect ${missingContactParts.join(", ")} in a single clean line at the top.`,
      replacements: [
        {
          label: "Complete contact line",
          text: `${baseEmail} | ${basePhone} | linkedin.com/in/your-handle | github.com/your-handle`,
        },
        {
          label: "Minimalist recruiter-ready format",
          text: `${baseEmail} | ${basePhone} | github.com/your-handle`,
        },
      ],
    });
  }

  if (!hasSummary) {
    pushFix({
      kind: "quick_fix",
      section: "SUMMARY",
      issueLabel: "Missing section",
      severity: "medium",
      originalText: "(No Summary or Objective section found)",
      highlightWord: "",
      whyItHurts: "Adding a crisp 2-line Summary right under your name immediately signals role fit to ATS and recruiters.",
      replacements: [
        {
          label: "Role-aligned 2-line summary",
          text: `SUMMARY\n${roleLabel} experienced in building scalable, maintainable applications${missingKeywords.length > 0 ? ` using ${missingKeywords.slice(0, 3).join(", ")}` : ""}.`,
        },
        {
          label: "Short impact-focused summary",
          text: `SUMMARY\nResults-focused ${roleLabel} passionate about clean architecture, reliable APIs, and shipping user-facing features on schedule.`,
        },
      ],
    });
  }

  if (!hasSkillsSection) {
    pushFix({
      kind: "quick_fix",
      section: "SKILLS",
      issueLabel: "Missing section",
      severity: "high",
      originalText: "(No SKILLS section heading found)",
      highlightWord: "",
      whyItHurts: "ATS parsers look specifically for a heading named 'SKILLS' to extract your technical keywords.",
      replacements: [
        {
          label: "Standard ATS heading",
          text: `SKILLS\n${missingKeywords.length > 0 ? missingKeywords.slice(0, 8).join(", ") : "JavaScript, React, Node.js, SQL, Git, REST APIs"}`,
        },
        {
          label: "Grouped ATS heading",
          text: `TECHNICAL SKILLS\n${formatSkillsGrouped(missingKeywords.length > 0 ? missingKeywords.slice(0, 8) : ["JavaScript", "React", "Node.js", "PostgreSQL", "Docker", "Git"])}`,
        },
      ],
    });
  }

  if (!hasExpSection) {
    pushFix({
      kind: "quick_fix",
      section: "EXPERIENCE / PROJECTS",
      issueLabel: "Missing section",
      severity: "high",
      originalText: "(No EXPERIENCE, INTERNSHIPS, or PROJECTS heading found)",
      highlightWord: "",
      whyItHurts: "Without a standard Experience or Projects section, your Impact & Action Verbs score drops sharply.",
      replacements: [
        {
          label: "For candidates with projects",
          text: `PROJECTS\nProject Name — Tech Stack\n- Built a full-stack web app with clean REST APIs and responsive UI.\n- Automated tests and deployed the application with reproducible builds.`,
        },
        {
          label: "For candidates with work/internships",
          text: `EXPERIENCE\nRole Title — Company | Dates\n- Engineered backend endpoints and frontend features supporting active users.\n- Collaborated with teammates to fix defects and streamline releases.`,
        },
      ],
    });
  }

  if (!hasEduSection) {
    pushFix({
      kind: "quick_fix",
      section: "EDUCATION",
      issueLabel: "Missing section",
      severity: "low",
      originalText: "(No EDUCATION heading found)",
      highlightWord: "",
      whyItHurts: "Most ATS parsers still expect a clearly labeled Education section.",
      replacements: [
        {
          label: "Standard single-line format",
          text: `EDUCATION\nB.Tech / B.S. in Computer Science — University Name | Graduation Year`,
        },
        {
          label: "Self-taught / bootcamp format",
          text: `EDUCATION\nFull-Stack Engineering Program — Institute Name | Year`,
        },
      ],
    });
  }

  // Sort high severity first so users tackle the biggest score-killers immediately
  const rank = { high: 0, medium: 1, low: 2 };
  return fixes.sort((a, b) => (rank[a.severity] ?? 9) - (rank[b.severity] ?? 9));
};
