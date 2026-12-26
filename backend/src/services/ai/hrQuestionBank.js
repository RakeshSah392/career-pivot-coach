/**
 * hrQuestionBank.js
 *
 * Curated Common HR, Introduction, and Behavioral Interview Questions
 * asked across almost every real-world software engineering interview.
 */

const INTRO_QUESTIONS = [
  {
    id: "hr-intro-1",
    questionText:
      "Tell me about yourself — walk me through your background, core technical strengths, and what brings you to this {targetRole} role.",
    expectedKeyConcepts: ["background", "projects", "skills", "impact", "motivation"],
    sampleAnswerOutline:
      "Present-Past-Future structure (60–90s): summarize your current focus, highlight 1–2 concrete projects or metrics with your primary stack, and connect why you are excited about this role.",
  },
  {
    id: "hr-intro-2",
    questionText:
      "Introduce yourself in 90 seconds, highlighting the most impactful project you have built with {stackSummary}.",
    expectedKeyConcepts: ["introduction", "architecture", "ownership", "outcome", "learning"],
    sampleAnswerOutline:
      "Briefly introduce your experience, explain the problem your project solved, your exact technical ownership, measurable results, and one key lesson learned.",
  },
  {
    id: "hr-intro-3",
    questionText:
      "Give me a quick overview of your engineering journey so far and why you chose {stackSummary} as your core stack.",
    expectedKeyConcepts: ["experience", "stack choice", "trade-offs", "growth", "goals"],
    sampleAnswerOutline:
      "Connect your hands-on background to why you enjoy this ecosystem, mentioning specific strengths of the stack and how you keep improving.",
  },
];

const BEHAVIORAL_QUESTIONS = [
  {
    id: "hr-beh-1",
    questionText:
      "Walk me through a challenging bug or production issue you debugged. How did you isolate the root cause and prevent it from happening again?",
    expectedKeyConcepts: ["reproduce", "logs", "root cause", "fix", "prevention"],
    sampleAnswerOutline:
      "Use STAR: describe the symptom/impact, how you narrowed down logs/metrics/code, the exact root cause, the fix, and the test or monitoring you added.",
  },
  {
    id: "hr-beh-2",
    questionText:
      "Tell me about a time you disagreed with a teammate or code reviewer on a technical approach. How did you handle it?",
    expectedKeyConcepts: ["trade-offs", "listening", "data", "compromise", "teamwork"],
    sampleAnswerOutline:
      "Show empathy and objectivity: explain both viewpoints, benchmarks or maintainability trade-offs you compared, and how you aligned on the best decision for the product.",
  },
  {
    id: "hr-beh-3",
    questionText:
      "Describe a situation where you had to learn an unfamiliar technology or codebase quickly under a tight deadline.",
    expectedKeyConcepts: ["prioritize", "documentation", "prototype", "feedback", "delivery"],
    sampleAnswerOutline:
      "Explain how you broke down the unknown into small milestones, read tests/docs, validated assumptions early, and shipped reliably on time.",
  },
  {
    id: "hr-beh-4",
    questionText:
      "Tell me about a mistake you made in code or deployment. What happened and what did you learn from it?",
    expectedKeyConcepts: ["ownership", "impact", "mitigation", "postmortem", "safeguard"],
    sampleAnswerOutline:
      "Take full ownership without blaming others, explain immediate mitigation/rollback, and describe the automated check or process improvement you introduced.",
  },
  {
    id: "hr-beh-5",
    questionText:
      "How do you balance code quality, testing, and shipping fast when product deadlines are tight?",
    expectedKeyConcepts: ["scope", "tests", "tech debt", "communication", "pragmatism"],
    sampleAnswerOutline:
      "Discuss isolating critical paths (auth/payments/data integrity) with tests while deferring non-critical polish transparently with documented follow-up tickets.",
  },
  {
    id: "hr-beh-6",
    questionText:
      "What are your biggest strengths as a {targetRole}, and what is one technical area you are actively improving right now?",
    expectedKeyConcepts: ["self-awareness", "strengths", "example", "growth", "action plan"],
    sampleAnswerOutline:
      "Back your strength with a real example, and pair your growth area with concrete steps you are taking (projects, benchmarks, or code reviews).",
  },
  {
    id: "hr-beh-7",
    questionText:
      "Why are you looking to join as a {targetRole} right now, and what kind of engineering culture brings out your best work?",
    expectedKeyConcepts: ["motivation", "ownership", "collaboration", "learning", "alignment"],
    sampleAnswerOutline:
      "Highlight genuine interest in solving user/scale problems, clear ownership, constructive code reviews, and continuous learning.",
  },
  {
    id: "hr-beh-8",
    questionText:
      "Tell me about a time you improved an application's speed, reliability, or developer experience on your own initiative.",
    expectedKeyConcepts: ["bottleneck", "measurement", "optimization", "before/after", "impact"],
    sampleAnswerOutline:
      "Quantify the before/after improvement (latency, bundle size, query time, or CI time) and explain how you measured it.",
  },
];

const normalizeKey = (text = "") =>
  String(text).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const formatPrompt = (template, { targetRole, stackSummary }) =>
  template
    .replace(/\{targetRole\}/g, targetRole || "Software Engineer")
    .replace(/\{stackSummary\}/g, stackSummary || "your primary tech stack");

export const pickHrQuestions = ({
  targetRole = "Software Engineer",
  techStacks = [],
  seniority = "mid",
  count = 1,
  includeIntro = true,
  avoidSet = new Set(),
} = {}) => {
  if (count <= 0) return [];
  const stackSummary =
    techStacks.length > 0 ? techStacks.slice(0, 3).join(", ") : "your primary tech stack";
  const difficulty =
    seniority === "junior" ? "entry" : seniority === "senior" || seniority === "staff" ? "advanced" : "intermediate";

  const results = [];

  if (includeIntro) {
    const shuffledIntro = [...INTRO_QUESTIONS].sort(() => Math.random() - 0.5);
    const introPick =
      shuffledIntro.find((q) => !avoidSet.has(normalizeKey(formatPrompt(q.questionText, { targetRole, stackSummary })))) ||
      shuffledIntro[0];

    if (introPick) {
      results.push({
        targetSkill: "HR & Introduction",
        questionType: "behavioral",
        difficulty,
        sectionCategory: "hr_intro",
        topic: "hr",
        subtopic: `hr:intro:${introPick.id}`,
        questionText: formatPrompt(introPick.questionText, { targetRole, stackSummary }),
        expectedKeyConcepts: introPick.expectedKeyConcepts,
        sampleAnswerOutline: introPick.sampleAnswerOutline,
      });
    }
  }

  const shuffledBeh = [...BEHAVIORAL_QUESTIONS].sort(() => Math.random() - 0.5);
  for (const q of shuffledBeh) {
    if (results.length >= count) break;
    const text = formatPrompt(q.questionText, { targetRole, stackSummary });
    if (avoidSet.has(normalizeKey(text))) continue;
    results.push({
      targetSkill: "HR & Behavioral",
      questionType: "behavioral",
      difficulty,
      sectionCategory: "hr_behavioral",
      topic: "hr",
      subtopic: `hr:behavioral:${q.id}`,
      questionText: text,
      expectedKeyConcepts: q.expectedKeyConcepts,
      sampleAnswerOutline: q.sampleAnswerOutline,
    });
  }

  // Top up if avoidSet skipped everything
  let idx = 0;
  while (results.length < count && idx < shuffledBeh.length) {
    const q = shuffledBeh[idx++];
    const text = formatPrompt(q.questionText, { targetRole, stackSummary });
    if (!results.some((r) => r.questionText === text)) {
      results.push({
        targetSkill: "HR & Behavioral",
        questionType: "behavioral",
        difficulty,
        sectionCategory: "hr_behavioral",
        topic: "hr",
        subtopic: `hr:behavioral:${q.id}`,
        questionText: text,
        expectedKeyConcepts: q.expectedKeyConcepts,
        sampleAnswerOutline: q.sampleAnswerOutline,
      });
    }
  }

  return results.slice(0, count);
};

export default { pickHrQuestions };
