/**
 * stackInterviewPool.js
 *
 * Bridges the 12 curated 500+ question stack banks (6,177 verified questions)
 * into the Mock Interview engine so every role/stack gets real-time shuffled,
 * non-repeating, multi-format interview questions (theory, common, pattern,
 * predict_output, find_bug, fix_code, logical) with zero cross-stack leakage.
 */

import { inferTopicAndSubtopic } from "./stackTaxonomy.js";

const STACK_STOPWORDS = new Set([
  "the", "and", "for", "are", "but", "not", "you", "all", "can", "was", "one", "our", "out",
  "how", "its", "may", "new", "now", "use", "with", "this", "that", "from", "they", "been",
  "have", "some", "them", "when", "will", "more", "into", "like", "time", "only", "just",
  "also", "than", "then", "such", "each", "make", "most", "does", "what", "your", "about",
  "after", "other", "which", "their", "there", "could", "would", "should", "using", "used",
  "where", "while", "always", "never", "first", "every", "simple", "terms", "technical",
  "detail", "code", "value", "data",
]);

const STACK_MODULES = {
  mern_fullstack: {
    label: "MERN Full-Stack",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/mern_fullstack.js"),
  },
  react_frontend: {
    label: "React / Frontend",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/react_frontend.js"),
  },
  node_backend: {
    label: "Node.js / Express",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/node_backend.js"),
  },
  java: {
    label: "Java / Spring Boot",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/java.js"),
  },
  python: {
    label: "Python / FastAPI",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/python.js"),
  },
  go: {
    label: "Go / Microservices",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/go.js"),
  },
  sql_db: {
    label: "SQL / Databases",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/sql_db.js"),
  },
  ai_ml: {
    label: "AI / ML / GenAI",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/ai_ml.js"),
  },
  angular_vue: {
    label: "Angular / Vue",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/angular_vue.js"),
  },
  cloud_devops: {
    label: "Cloud / DevOps",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/cloud_devops.js"),
  },
  qa_sdet: {
    label: "QA / SDET",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/qa_sdet.js"),
  },
  system_design: {
    label: "System Design",
    loader: () => import("../../../../frontend/src/data/stackWorkspaces/stacks/system_design.js"),
  },
};

const cache = new Map();

const extractConcepts = (answer = "", fixCode = "") => {
  const tokens = `${answer} ${fixCode}`
    .toLowerCase()
    .replace(/in simple terms:|technical detail:/gi, " ")
    .replace(/[^a-z0-9_+.#/-]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STACK_STOPWORDS.has(w));
  return Array.from(new Set(tokens)).slice(0, 8);
};

const normalizeRawQuestion = (entry, stackLabel, stackId = "") => {
  const isArr = Array.isArray(entry);
  const section = isArr ? entry[0] : entry.section;
  const diffRaw = isArr ? entry[1] : entry.difficulty || "Medium";
  const title = isArr ? entry[2] : entry.title;
  const prompt = isArr ? entry[3] : entry.prompt;
  const answer = isArr ? entry[4] : entry.answer;
  const code = isArr ? entry[5] || "" : entry.code || "";
  const fixCode = isArr ? entry[6] || "" : entry.fixCode || "";
  const explanation = isArr ? entry[7] || "" : entry.explanation || "";

  const difficulty =
    diffRaw === "Easy" ? "entry" : diffRaw === "Hard" ? "advanced" : "intermediate";

  const questionType =
    section === "find_bug" || section === "fix_code"
      ? "debugging"
      : stackLabel === "System Design"
      ? "system_design"
      : stackLabel === "QA / SDET"
      ? "qa_strategy"
      : "technical";

  const questionText =
    title && !prompt.toLowerCase().includes(title.toLowerCase().slice(0, 14))
      ? `${title}: ${prompt}`
      : prompt;

  const outlineParts = [answer];
  if (fixCode) outlineParts.push(`\n\nCorrected Code:\n${fixCode}`);
  if (explanation) outlineParts.push(`\n\nWhy it matters: ${explanation}`);

  const { topic, subtopic } = inferTopicAndSubtopic({
    stackId,
    stackLabel,
    questionText,
    title,
    section,
  });

  return {
    targetSkill: stackLabel,
    questionType,
    difficulty,
    sectionCategory: section,
    topic,
    subtopic,
    questionText,
    code,
    expectedKeyConcepts: extractConcepts(answer, fixCode),
    sampleAnswerOutline: outlineParts.join(""),
  };
};

export const loadBackendStackPool = async (stackId) => {
  const cfg = STACK_MODULES[stackId];
  if (!cfg) return [];
  if (cache.has(stackId)) return cache.get(stackId);
  try {
    const mod = await cfg.loader();
    const raw = mod.STACK_QUESTIONS || [];
    const normalized = raw.map((item) => normalizeRawQuestion(item, cfg.label, stackId));
    cache.set(stackId, normalized);
    return normalized;
  } catch {
    return [];
  }
};

/**
 * Resolves matching stack IDs strictly from the candidate's targetRole & techStacks.
 */
export const resolveStackIdsForInterview = ({ targetRole = "", techStacks = [] } = {}) => {
  const blob = `${techStacks.join(" ")} ${targetRole}`.toLowerCase();
  const ids = new Set();

  if (/\bmern\b|full[\s-]?stack/.test(blob)) ids.add("mern_fullstack");
  if (/\b(react|next\.?js|front[\s-]?end|html|css|javascript|typescript|ui\b)/.test(blob)) {
    ids.add("react_frontend");
  }
  if (/\b(angular|vue|rxjs|pinia)\b/.test(blob)) ids.add("angular_vue");
  if (/\b(node\.?js|express|fastify|back[\s-]?end)\b/.test(blob)) ids.add("node_backend");
  if (/\b(java|spring|hibernate|jvm)\b/.test(blob)) ids.add("java");
  if (/\b(python|django|flask|fastapi)\b/.test(blob)) ids.add("python");
  if (/\b(golang|\bgo\b)\b/.test(blob)) ids.add("go");
  if (/\b(sql|postgres|postgresql|mysql|mongodb|database|dba)\b/.test(blob)) ids.add("sql_db");
  if (/\b(ai|ml|llm|genai|rag|agent|pytorch|vector)\b/.test(blob)) ids.add("ai_ml");
  if (/\b(qa|sdet|playwright|selenium|cypress|testing)\b/.test(blob)) ids.add("qa_sdet");
  if (/\b(cloud|aws|docker|kubernetes|k8s|devops|ci\/cd|terraform)\b/.test(blob)) {
    ids.add("cloud_devops");
  }
  if (/\b(system design|hld|lld|architect|distributed)\b/.test(blob)) ids.add("system_design");

  return Array.from(ids);
};

const fisherYates = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Picks a real-time shuffled, non-repeating, multi-type question set from the 6,177-Q banks,
 * starting at the candidate's seniority level and progressively weaving in deeper challenges.
 */
export const pickShuffledStackQuestions = async ({
  targetRole = "",
  techStacks = [],
  seniority = "mid",
  interviewType = "technical",
  questionCount = 10,
  avoidSet = new Set(),
  weakSubtopics = [],
  recentSubtopics = [],
}) => {
  if (interviewType === "behavioral") return [];

  const stackIds = resolveStackIdsForInterview({ targetRole, techStacks });
  if (stackIds.length === 0) return [];

  const pools = await Promise.all(stackIds.map(loadBackendStackPool));
  // Focus on the top ~350 most commonly asked questions per stack (balanced across
  // common, theory, pattern, predict_output, find_bug, fix_code, and logical)
  // before Fisher-Yates shuffling so high-frequency interview classics stay front and center.
  const curatedTopPerPool = pools.map((pool) => {
    const bySection = new Map();
    for (const q of pool) {
      const sec = q.sectionCategory || "common";
      if (!bySection.has(sec)) bySection.set(sec, []);
      if (bySection.get(sec).length < 55) {
        bySection.get(sec).push(q);
      }
    }
    return Array.from(bySection.values()).flat().slice(0, 350);
  });

  let combined = curatedTopPerPool.flat().filter((q) => {
    const key = q.questionText.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (avoidSet.has(key)) return false;
    if (interviewType === "debugging") {
      return q.sectionCategory === "find_bug" || q.sectionCategory === "fix_code";
    }
    if (interviewType === "system_design") {
      return q.sectionCategory === "logical" || q.sectionCategory === "pattern" || q.questionType === "system_design";
    }
    return true;
  });

  if (combined.length === 0) return [];
  combined = fisherYates(combined);

  // Split by difficulty & shuffle within each bucket for true real-time variety!
  const easy = combined.filter((q) => q.difficulty === "entry");
  const med = combined.filter((q) => q.difficulty === "intermediate");
  const hard = combined.filter((q) => q.difficulty === "advanced");

  // Mix ALL 7 question types evenly while enforcing distinct subtopics first
  // and prioritizing weakSubtopics (< 70/100) for spaced repetition.
  const weakSet = new Set((weakSubtopics || []).filter(Boolean));
  const recentSubtopicFreq = new Map();
  for (const sub of recentSubtopics || []) {
    if (sub) recentSubtopicFreq.set(sub, (recentSubtopicFreq.get(sub) || 0) + 1);
  }

  const picked = [];
  const usedSections = new Map();
  const usedSubtopicsInSession = new Map();

  const scoreCandidatePriority = (q) => {
    const subCountInSession = usedSubtopicsInSession.get(q.subtopic) || 0;
    const secCount = usedSections.get(q.sectionCategory) || 0;
    const isWeak = weakSet.has(q.subtopic) ? -3 : 0; // Boost weak subtopics for spaced repetition
    const cooldownPenalty = Math.min(3, recentSubtopicFreq.get(q.subtopic) || 0);
    // Heavily favor unseen subtopics in the current session first (subCountInSession * 10)
    return subCountInSession * 10 + secCount * 2 + isWeak + cooldownPenalty;
  };

  const pullFromBucket = (bucket, maxTake) => {
    let taken = 0;
    while (bucket.length > 0 && taken < maxTake && picked.length < questionCount) {
      bucket.sort((a, b) => scoreCandidatePriority(a) - scoreCandidatePriority(b));
      const item = bucket.shift();
      picked.push(item);
      usedSections.set(item.sectionCategory, (usedSections.get(item.sectionCategory) || 0) + 1);
      if (item.subtopic) {
        usedSubtopicsInSession.set(item.subtopic, (usedSubtopicsInSession.get(item.subtopic) || 0) + 1);
      }
      taken++;
    }
  };

  if (seniority === "junior") {
    // Start with Easy basics (~50%), then go deeper into Medium (~40%) and stretch Hard (~10%)
    pullFromBucket(easy, Math.ceil(questionCount * 0.5));
    pullFromBucket(med, Math.ceil(questionCount * 0.4));
    pullFromBucket(hard, questionCount - picked.length);
  } else if (seniority === "mid") {
    pullFromBucket(easy, Math.max(1, Math.floor(questionCount * 0.2)));
    pullFromBucket(med, Math.ceil(questionCount * 0.6));
    pullFromBucket(hard, questionCount - picked.length);
  } else {
    // Senior / Staff: mostly Medium + Hard challenges, plus occasional sharp conceptual curveball
    pullFromBucket(med, Math.ceil(questionCount * 0.45));
    pullFromBucket(hard, Math.ceil(questionCount * 0.45));
    pullFromBucket(easy, questionCount - picked.length);
  }

  // Top up any remaining slots if a bucket was small
  const leftovers = fisherYates([...easy, ...med, ...hard]);
  while (picked.length < questionCount && leftovers.length > 0) {
    picked.push(leftovers.shift());
  }

  return picked.slice(0, questionCount);
};
