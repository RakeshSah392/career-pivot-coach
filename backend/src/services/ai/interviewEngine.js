/**
 * interviewEngine.js
 *
 * Universal Mock Interview Engine (Phase 3):
 * 1. Dynamic question generation for ANY role, stack, seniority, and round type
 *    (`technical`, `system_design`, `behavioral`, `debugging`, `qa_strategy`, `mixed`).
 * 2. Semantic LLM Grading (catches technically WRONG answers even with buzzwords!)
 *    with a deterministic anti-buzzword / contradiction safety net when offline.
 * 3. Generates 1 adaptive follow-up question tailored to what the candidate wrote or missed.
 */

import { z } from "zod";
import {
  QUESTION_REPOSITORY,
  createDynamicQuestion,
  generateQuestionsForSession,
  isQuestionAllowedForScope,
} from "./interviewQuestionBank.js";
import { pickShuffledStackQuestions } from "./stackInterviewPool.js";
import { pickHrQuestions } from "./hrQuestionBank.js";
import { inferTopicAndSubtopic, getStackEvaluationCriteria } from "./stackTaxonomy.js";
import { evaluateAnswer as deterministicEvaluate } from "./interviewEvaluator.js";
import {
  isAnyAiProviderConfigured,
  generateStructuredJson,
} from "./provider.js";

// ─── Anti-Buzzword & Factual Misconception Detector (Deterministic Guard) ─────

const TECHNICAL_MISCONCEPTIONS = [
  {
    pattern: /\b(kubernetes|k8s)\b[^.]{0,60}\b(replaces?|is the same as)\b[^.]{0,30}\b(database|sql|html|css|browser)\b/i,
    note: "Kubernetes orchestrates containers; it does not replace databases or frontend technologies.",
  },
  {
    pattern: /\bunit tests?\b[^.]{0,50}\b(should|must|always)\b[^.]{0,30}\b(hit|connect to|use)\b[^.]{0,25}\b(production|prod)\b/i,
    note: "Unit tests should stay isolated and fast—never hit production systems or live production databases.",
  },
  {
    pattern: /\b(sql|postgres|postgresql|mysql)\b[^.]{0,40}\b(has no schema|is schemaless|cannot join|no acid)\b/i,
    note: "Relational SQL databases enforce schemas, support JOINs, and provide ACID transactions.",
  },
  {
    pattern: /\breadiness probe\b(?![^.]{0,80}\b(?:not|never|without|doesn'?t|does not|won'?t|no)\s+restart)[^.]{0,40}\b(restarts?|kills?)\b[^.]{0,20}\b(container|pod)\b/i,
    note: "Readiness probes control traffic routing (remove pod from Service endpoints); liveness probes restart containers.",
  },
  {
    pattern: /\b(kafka|message queue)\b[^.]{0,50}\b(guarantees?|provides?)\b[^.]{0,25}\bglobal ordering\b[^.]{0,25}\bacross all partitions\b/i,
    note: "Kafka guarantees ordering strictly within a single partition, not globally across multiple partitions.",
  },
  {
    pattern: /\b(thread\.sleep|hardcoded sleep|settimeout)\b[^.]{0,40}\b(best practice|eliminates? flakiness|recommended wait)\b/i,
    note: "Fixed sleeps increase runtime and flakiness; use explicit/web-first auto-waiting assertions instead.",
  },
  {
    pattern: /\btypescript\b[^.]{0,40}\b(validates?|checks?)\b[^.]{0,65}\b(at runtime|runtime api)\b/i,
    note: "TypeScript types are erased at compile time and do NOT validate untrusted API payloads at runtime.",
  },
  {
    pattern: /\brag\b[^.]{0,50}\b(eliminates? all hallucinations?|retrains? the llm weights?|fine-?tunes? the model)\b/i,
    note: "RAG injects retrieved context at inference time; it reduces (not eliminates) hallucinations and does not retrain model weights.",
  },
  {
    pattern: /\b(jwt|json web token)\b[^.]{0,45}\b(encrypted by default|hides? secrets? securely|cannot be decoded)\b/i,
    note: "Standard JWS/JWT payloads are base64url-encoded (readable by anyone), not encrypted.",
  },
  {
    pattern: /\b(cors)\b[^.]{0,45}\b(replaces? authentication|encrypts? traffic)\b/i,
    note: "CORS is a browser origin policy, not authentication or transport encryption.",
  },
];

const BUZZWORD_LIST = [
  "synergy",
  "paradigm",
  "leverage",
  "blockchain",
  "quantum",
  "web3",
  "disruptive",
  "cutting-edge",
  "holistic",
  "enterprise-grade",
  "ai-powered",
  "hyper-scale",
  "best-in-class",
  "next-gen",
  "cloud-native",
  "serverless",
  "microservices",
];

/**
 * Detects factual misconceptions and buzzword-stuffing with low concrete substance.
 */
export const detectAnswerRedFlags = (answerText = "", expectedConcepts = []) => {
  const redFlags = [];
  const lower = answerText.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);

  for (const m of TECHNICAL_MISCONCEPTIONS) {
    if (m.pattern.test(answerText)) {
      redFlags.push(`Technical inaccuracy: ${m.note}`);
    }
  }

  // Buzzword stuffing detection: lots of generic hype words + zero/near-zero expected concepts
  const buzzHits = BUZZWORD_LIST.filter((bw) => lower.includes(bw));
  const conceptHits = expectedConcepts.filter((c) => lower.includes(c.toLowerCase()));
  if (buzzHits.length >= 3 && conceptHits.length <= 1 && words.length >= 15) {
    redFlags.push(
      `Buzzword-heavy with low technical substance (${buzzHits.slice(0, 4).join(", ")}) — answer misses concrete mechanisms.`
    );
  }

  // Repetition/padding detection
  if (words.length >= 25) {
    const uniqueRatio = new Set(words).size / words.length;
    if (uniqueRatio < 0.42) {
      redFlags.push(
        "Repetitive phrasing detected — focus on distinct technical mechanisms and trade-offs."
      );
    }
  }

  return { redFlags, buzzHits, conceptHits };
};

// ─── Adaptive Follow-Up Generator (Deterministic Fallback) ────────────────────

const buildDeterministicFollowUp = ({ question, answerText, evaluation, missingConcepts }) => {
  const redFlags = evaluation.redFlagsDetected || [];
  if (redFlags.length > 0) {
    return {
      questionText: `Let's double-check one point from your answer: ${redFlags[0].replace(/^Technical inaccuracy:\s*/i, "")} How would you revise your approach to ${question.targetSkill} with that in mind?`,
      focusArea: "Correction & Fundamentals",
      reason: "Triggered by a technical inaccuracy or buzzword-heavy claim in your previous response.",
    };
  }

  if (missingConcepts.length > 0) {
    const focus = missingConcepts[0];
    return {
      questionText: `You covered the basics well, but didn't mention "${focus}". In a production ${question.targetSkill} system, how does ${focus} work and what breaks if you ignore it?`,
      focusArea: focus,
      reason: `Adapts to the missing core concept "${focus}" from your response.`,
    };
  }

  if (answerText.split(/\s+/).filter(Boolean).length < 45) {
    return {
      questionText: `Can you walk through a concrete real-world example of ${question.targetSkill}—including one failure mode you hit or would monitor for?`,
      focusArea: "Concrete Production Depth",
      reason: "Your previous answer was brief; interviewers probe for real operational depth.",
    };
  }

  return {
    questionText: `If traffic or data volume grew 10× for your ${question.targetSkill} design, what would become the first bottleneck and what trade-off would you accept to scale it?`,
    focusArea: "10× Scale & Trade-offs",
    reason: "Strong base answer — advancing to senior-level scale and trade-off probing.",
  };
};

// ─── Zod v4 Schemas for Structured LLM Outputs ────────────────────────────────

const generatedQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        targetSkill: z.string().trim().min(1).max(80),
        questionType: z.enum([
          "technical",
          "behavioral",
          "system_design",
          "debugging",
          "qa_strategy",
        ]),
        difficulty: z.enum(["entry", "intermediate", "advanced"]).default("intermediate"),
        questionText: z.string().trim().min(15).max(800),
        topic: z.string().trim().max(60).optional().default(""),
        subtopic: z.string().trim().max(100).optional().default(""),
        expectedKeyConcepts: z.array(z.string().trim().min(1)).min(3).max(10),
        sampleAnswerOutline: z.string().trim().min(15).max(1200),
      })
    )
    .min(1)
    .max(30),
});

const semanticGradeSchema = z.object({
  correctness: z.number().min(0).max(100),
  clarity: z.number().min(0).max(100),
  relevance: z.number().min(0).max(100),
  practicalUnderstanding: z.number().min(0).max(100),
  overallQuestionScore: z.number().min(0).max(100),
  strengths: z.array(z.string().trim()).max(5).default([]),
  improvements: z.array(z.string().trim()).max(5).default([]),
  redFlagsDetected: z.array(z.string().trim()).max(5).default([]),
  evaluationNotes: z.string().trim().min(5).max(1000),
  rubric5D: z
    .object({
      technicalDepth: z.number().min(0).max(100),
      problemSolving: z.number().min(0).max(100),
      codeQuality: z.number().min(0).max(100),
      edgeCases: z.number().min(0).max(100),
      communication: z.number().min(0).max(100),
    })
    .optional(),
  followUpQuestion: z.object({
    questionText: z.string().trim().min(10).max(500),
    focusArea: z.string().trim().max(100).default("Deep Dive"),
    reason: z.string().trim().max(250).default("Follow-up based on your answer."),
  }),
});

const followUpGradeSchema = z.object({
  score: z.number().min(0).max(100),
  feedback: z.string().trim().min(10).max(800),
  nextFollowUp: z
    .object({
      questionText: z.string().trim().min(10).max(500),
      focusArea: z.string().trim().max(100).default("Deep Dive"),
      reason: z.string().trim().max(250).default("Probing deeper based on your follow-up."),
    })
    .nullable()
    .optional()
    .default(null),
});

// ─── 1. Dynamic Question Generation ───────────────────────────────────────────

const inferDifficulty = (years = 0, seniority = "") => {
  if (seniority === "junior") return "entry";
  if (seniority === "mid") return "intermediate";
  if (seniority === "senior" || seniority === "staff") return "advanced";
  if (years >= 6) return "advanced";
  if (years <= 1) return "entry";
  return "intermediate";
};

const normalizeText = (text = "") =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const pickRoundQuestionsFallback = ({
  gapSkills = [],
  techStacks = [],
  seniority = "mid",
  targetRole = "Software Engineer",
  interviewType = "technical",
  questionCount = 3,
  avoidQuestionTexts = [],
}) => {
  // Handle specialized round types cleanly with non-repeating stack awareness
  if (interviewType === "debugging" || interviewType === "qa_strategy" || interviewType === "system_design") {
    const avoided = new Set(avoidQuestionTexts.map(normalizeText).filter(Boolean));
    const usedTexts = new Set(avoided);
    const prioritizedSkills = Array.from(
      new Set([...(techStacks || []), ...(gapSkills || [])].map((s) => s.trim()).filter(Boolean))
    );
    const selected = [];
    const pushUnique = (item) => {
      const key = normalizeText(item.questionText);
      if (usedTexts.has(key)) return false;
      usedTexts.add(key);
      selected.push(item);
      return true;
    };

    // Prioritize matching skills first for tailored debugging/qa_strategy/system_design questions.
    for (const skill of prioritizedSkills) {
      if (selected.length >= questionCount) break;
      const repoMatch = QUESTION_REPOSITORY.find(
        (q) =>
          q.questionType === interviewType &&
          q.targetSkill.toLowerCase().includes(skill.toLowerCase()) &&
          !usedTexts.has(normalizeText(q.questionText))
      );
      if (repoMatch) {
        pushUnique({ ...repoMatch });
        continue;
      }

      if (interviewType === "debugging") {
        pushUnique({
          targetSkill: skill,
          questionType: "debugging",
          difficulty: inferDifficulty(0, seniority),
          questionText: `As a ${seniority} ${targetRole}, a production service relying on ${skill} suddenly sees elevated errors and timeouts after a release. How do you triage, isolate the bug, and prevent regression?`,
          expectedKeyConcepts: [skill.toLowerCase(), "rollback", "logs", "metrics", "trace", "reproduce", "root cause", "regression test"],
          sampleAnswerOutline: `Mitigate blast radius first (rollback or feature flag), inspect logs/traces around ${skill}, isolate the smallest reproducible case, fix root cause, and add an automated regression test.`,
        });
      } else if (interviewType === "qa_strategy") {
        pushUnique({
          targetSkill: skill,
          questionType: "qa_strategy",
          difficulty: inferDifficulty(0, seniority),
          questionText: `How would a ${seniority} engineer design a risk-based test and quality-gate strategy for a feature built with ${skill}?`,
          expectedKeyConcepts: [skill.toLowerCase(), "risk-based", "test pyramid", "edge case", "ci gate", "contract test", "flakiness", "metrics"],
          sampleAnswerOutline: `Prioritize highest-risk user flows, layer unit/API/E2E checks for ${skill}, add negative and security edge cases, enforce CI gates, and measure defect escape rate.`,
        });
      } else {
        pushUnique({
          targetSkill: skill,
          questionType: "system_design",
          difficulty: inferDifficulty(0, seniority),
          questionText: `Design a resilient, horizontally scalable ${targetRole} architecture using ${skill} for 10,000 requests/second. What trade-offs, failure modes, and bottlenecks matter most at ${seniority} scope?`,
          expectedKeyConcepts: [skill.toLowerCase(), "scalability", "bottleneck", "failover", "latency", "observability", "consistency", "trade-off"],
          sampleAnswerOutline: `Clarify SLA/throughput requirements, sketch components around ${skill}, detail caching/partitioning/backpressure, address single points of failure, and state key CAP/latency trade-offs.`,
        });
      }
    }

    const scope = { targetRole, prioritizedSkills };
    for (const q of QUESTION_REPOSITORY.filter(
      (item) => item.questionType === interviewType && isQuestionAllowedForScope(item, scope)
    )) {
      if (selected.length >= questionCount) break;
      pushUnique({ ...q });
    }

    let variant = 0;
    while (selected.length < questionCount) {
      const skill = prioritizedSkills[variant % Math.max(1, prioritizedSkills.length)] || targetRole;
      const dyn = createDynamicQuestion(skill, interviewType, { seniority, targetRole, variant });
      if (!pushUnique(dyn)) {
        pushUnique({
          ...dyn,
          questionText: `${dyn.questionText} [Variant #${selected.length + 1}]`,
        });
      }
      variant += 1;
    }
    return selected.slice(0, questionCount);
  }

  return generateQuestionsForSession({
    gapSkills,
    techStacks,
    seniority,
    targetRole,
    interviewType,
    questionCount,
    avoidQuestionTexts,
  });
};

export const generateInterviewQuestions = async ({
  gapSkills = [],
  techStacks = [],
  seniority = "mid",
  targetRole = "Software Engineer",
  roleDomain = "fullstack",
  yearsOfExperience = 2,
  interviewType = "technical",
  questionCount = 3,
  avoidQuestionTexts = [],
  weakSubtopics = [],
  recentSubtopics = [],
  consentToAiProcessing = false,
}) => {
  const count = Math.max(1, Math.min(30, questionCount));
  const difficulty = inferDifficulty(yearsOfExperience, seniority);
  const stackSummary =
    techStacks.length > 0 ? techStacks.join(", ") : gapSkills.slice(0, 8).join(", ") || "Core role competencies";
  const stackCriteria = getStackEvaluationCriteria({ targetRole, techStacks });
  const avoidSet = new Set(avoidQuestionTexts.map(normalizeText).filter(Boolean));
  const avoidBlock =
    avoidQuestionTexts.length > 0
      ? `\nDO NOT repeat or paraphrase any of these recently asked questions:\n${avoidQuestionTexts
          .slice(0, 12)
          .map((q) => `- ${q.slice(0, 180)}`)
          .join("\n")}`
      : "";

  if (consentToAiProcessing && isAnyAiProviderConfigured() && count <= 10) {
    // Rotate real-life interview patterns every session so even the exact same
    // tech stack produces a fresh opening & mix of coding, debugging, and scenario rounds.
    const patternPool = [
      "Real-world production debugging scenario",
      "Write-from-scratch live coding / implementation task",
      "Code-review bug hunt & edge-case analysis",
      "Architecture trade-off & scalability decision",
      "Deep conceptual mechanism & failure-mode question",
      "Predict output / subtle runtime behavior trace",
    ].sort(() => Math.random() - 0.5);
    const sessionPatternBlueprint = Array.from(
      { length: count },
      (_, idx) => `Q${idx + 1}: ${patternPool[idx % patternPool.length]}`
    ).join(" | ");

    const systemInstruction = `You are a Principal Hiring Manager conducting a realistic ${interviewType} interview for a ${seniority} ${targetRole} (${difficulty} difficulty, domain: ${roleDomain}).
STRICT ROLE-SCOPE RULE:
- Ask ONLY questions directly relevant to ${targetRole} and the selected tech stacks (${stackSummary}) at ${seniority} level.
- Do NOT ask AWS, Docker, Kubernetes, Terraform, or CI/CD deployment questions unless they are explicitly listed in the selected tech stacks or target role!
- Cover DISTINCT subtopics across questions (never ask 2+ questions on the same narrow subtopic).
- Stack-Specific Engineering Criteria to test:
- ${stackCriteria}
- Follow the session pattern blueprint so every session feels like a real multi-round interview (coding, debugging, scenarios, trade-offs) and NEVER repeats prior questions.
- For junior/fresher roles, emphasize clear fundamentals, conceptual understanding, debugging basics, and real-world edge cases rather than org-wide distributed infrastructure.
Return strictly valid JSON with NO markdown wrapper. Every question must be practical, non-generic, and MUST NOT repeat prior session questions.`;

    const userPrompt = `Generate exactly ${count} fresh, non-repeating interview questions.
Session Variety Seed: ${Date.now()}-${Math.floor(Math.random() * 10000)}
Required Session Pattern Blueprint: ${sessionPatternBlueprint}
Target role: ${targetRole}
Seniority level: ${seniority} (${difficulty}, ~${yearsOfExperience} yrs profile exp)
Selected tech stacks: ${stackSummary}
Domain: ${roleDomain}
Round type: ${interviewType} (valid questionType values: technical, behavioral, system_design, debugging, qa_strategy)
Priority skill gaps: ${gapSkills.slice(0, 8).join(", ") || "None declared"}
Spaced-repetition weak subtopics to prioritize if relevant: ${weakSubtopics.slice(0, 6).join(", ") || "None"}
Recently covered subtopics to deprioritize (unless weak): ${Array.from(new Set(recentSubtopics)).slice(0, 8).join(", ") || "None"}${avoidBlock}

Return JSON:
{
  "questions": [
    {
      "targetSkill": "Exact stack or skill name",
      "questionType": "${interviewType === "mixed" ? "technical" : interviewType}",
      "difficulty": "${difficulty}",
      "questionText": "Realistic scenario, live coding, or debugging interview question",
      "expectedKeyConcepts": ["concept1", "concept2", "concept3", "concept4", "concept5"],
      "sampleAnswerOutline": "Concise ideal answer outline covering mechanism + trade-off"
    }
  ]
}`;

    const aiRes = await generateStructuredJson({
      task: "interview_questions",
      systemInstruction,
      userPrompt,
      schema: generatedQuestionsSchema,
      temperature: 0.72,
      useCache: false,
    });

    if (aiRes?.data?.questions?.length) {
      const avoided = new Set(avoidQuestionTexts.map(normalizeText).filter(Boolean));
      const fresh = aiRes.data.questions.filter((q) => !avoided.has(normalizeText(q.questionText)));
      if (fresh.length >= Math.min(count, 1)) {
        // Ensure every AI-generated question carries normalized topic & subtopic tags
        const taggedFresh = fresh.map((q) => {
          if (q.topic && q.subtopic) return q;
          const inferred = inferTopicAndSubtopic({
            stackLabel: q.targetSkill || targetRole,
            questionText: q.questionText,
          });
          return { ...q, topic: q.topic || inferred.topic, subtopic: q.subtopic || inferred.subtopic };
        });
        // Fill any shortage from deterministic non-repeating pool.
        const filled = [...taggedFresh];
        if (filled.length < count) {
          const extras = pickRoundQuestionsFallback({
            gapSkills,
            techStacks,
            seniority,
            targetRole,
            interviewType,
            questionCount: count - filled.length,
            avoidQuestionTexts: [...avoidQuestionTexts, ...filled.map((q) => q.questionText)],
          });
          filled.push(...extras);
        }
        return {
          questions: filled.slice(0, count),
          metadata: {
            engine: `${aiRes.model} + universal-interview-engine-v3`,
            isAiGenerated: true,
            transparencyNotice: `Fresh ${seniority}-level questions generated by ${aiRes.provider} (${aiRes.model})${aiRes.cached ? " [cached]" : ""} for ${targetRole} [${stackSummary}].`,
          },
        };
      }
    }
  }

  // 1b. Draw fresh, real-time shuffled, multi-type questions:
  //     - For `behavioral`: draw directly from the curated HR/Behavioral bank.
  //     - For `mixed` / `technical` (>= 3 Qs): open Q1 with a classic HR/Intro question
  //       ("Introduce yourself" / background) and fill the rest from the Top-350
  //       stack-specific questions for the chosen tech stack & seniority!
  if (interviewType === "behavioral") {
    const hrOnly = pickHrQuestions({
      targetRole,
      techStacks,
      seniority,
      count,
      includeIntro: true,
      avoidSet,
    });
    return {
      questions: hrOnly,
      metadata: {
        engine: "hr-behavioral-bank-v1",
        isAiGenerated: false,
        transparencyNotice: `Curated HR & Behavioral interview (${hrOnly.length} questions) for ${seniority} ${targetRole}.`,
      },
    };
  }

  const wantsHrOpener =
    (interviewType === "mixed" || interviewType === "technical") && count >= 3;
  const hrTargetCount = !wantsHrOpener ? 0 : count >= 8 && interviewType === "mixed" ? 2 : 1;
  const hrPicks = pickHrQuestions({
    targetRole,
    techStacks,
    seniority,
    count: hrTargetCount,
    includeIntro: true,
    avoidSet,
  });

  const techNeeded = Math.max(0, count - hrPicks.length);
  const stackBankPicks = await pickShuffledStackQuestions({
    targetRole,
    techStacks,
    seniority,
    interviewType,
    questionCount: techNeeded,
    avoidSet,
    weakSubtopics,
    recentSubtopics,
  });

  if (hrPicks.length + stackBankPicks.length >= count) {
    // Open with HR Intro (Q1), then stack-specific tech/coding questions,
    // and place any 2nd HR behavioral question near the end like a real interview!
    const ordered = [];
    if (hrPicks[0]) ordered.push(hrPicks[0]);
    ordered.push(...stackBankPicks);
    if (hrPicks[1]) ordered.splice(Math.max(1, ordered.length - 1), 0, hrPicks[1]);

    return {
      questions: ordered.slice(0, count),
      metadata: {
        engine: "role-strict-shuffled-bank-v4",
        isAiGenerated: false,
        transparencyNotice: `Fresh ${seniority}-level real-life loop (${count} non-repeating questions: HR Intro + Top ${stackSummary || targetRole} questions).`,
      },
    };
  }

  const combinedSoFar = [
    ...(hrPicks[0] ? [hrPicks[0]] : []),
    ...stackBankPicks,
    ...(hrPicks[1] ? [hrPicks[1]] : []),
  ];
  const remainingNeeded = count - combinedSoFar.length;
  const fallbackExtras = pickRoundQuestionsFallback({
    gapSkills,
    techStacks,
    seniority,
    targetRole,
    interviewType: interviewType === "mixed" && stackBankPicks.length > 0 ? "behavioral" : interviewType,
    questionCount: remainingNeeded,
    avoidQuestionTexts: [...avoidQuestionTexts, ...combinedSoFar.map((q) => q.questionText)],
  });

  return {
    questions: [...combinedSoFar, ...fallbackExtras].slice(0, count),
    metadata: {
      engine: "deterministic-rubric-evaluator-v4",
      isAiGenerated: false,
      transparencyNotice:
        "Questions & grading run deterministically offline with non-repeating shuffled banks, anti-buzzword checks, and adaptive follow-ups. Enable Cloud AI consent for live semantic LLM grading.",
    },
  };
};

// ─── 2. Semantic Grading + Anti-Buzzword Guard + Adaptive Follow-Up ───────────

// ─── Delivery & 5-Dimension Hire Rubric Helpers (Phase 4) ─────────────────────

const FILLER_REGEX = /\b(um+|uh+|like|basically|actually|literally|you know|kind of|sort of)\b/gi;

export const computeDeliveryMetrics = (answerText = "", questionType = "technical") => {
  const clean = String(answerText || "").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const matches = clean.match(FILLER_REGEX) || [];
  const uniqueFillers = Array.from(new Set(matches.map((m) => m.toLowerCase())));

  const isBehavioral = questionType === "behavioral";
  const matchedComponents = [];
  if (isBehavioral) {
    if (/\b(situation|context|project|team|when i|while working|production|deadline)\b/i.test(clean)) {
      matchedComponents.push("Situation");
    }
    if (/\b(task|goal|needed to|responsible|challenge|objective|problem)\b/i.test(clean)) {
      matchedComponents.push("Task");
    }
    if (/\b(i built|i implemented|i debugged|i refactored|i led|action|steps|isolated|fixed)\b/i.test(clean)) {
      matchedComponents.push("Action");
    }
    if (/\b(result|impact|reduced|improved|saved|latency|prevented|learned|outcome|%)\b/i.test(clean)) {
      matchedComponents.push("Result");
    }
  }

  return {
    wordCount: words.length,
    fillerCount: matches.length,
    fillerWordsFound: uniqueFillers.slice(0, 8),
    starCheck: {
      isBehavioral,
      matchedComponents,
      passed: isBehavioral ? matchedComponents.length >= 3 : false,
    },
  };
};

const derive5DRubric = ({
  correctness,
  clarity,
  relevance,
  practicalUnderstanding,
  answerText = "",
  redFlags = [],
}) => {
  const hasCode = /\[Written Code\]:|function\s+|const\s+|def\s+|class\s+|SELECT\s+/i.test(answerText);
  const mentionsEdgeCases = /\b(edge case|null|empty|timeout|retry|race condition|overflow|boundary|error|401|500)\b/i.test(
    answerText
  );
  const cap = redFlags.length > 0 ? 40 : 100;

  return {
    technicalDepth: Math.min(cap, Math.round(correctness)),
    problemSolving: Math.min(cap, Math.round((correctness * 0.5 + practicalUnderstanding * 0.5))),
    codeQuality: Math.min(cap, Math.round(hasCode ? (correctness + practicalUnderstanding) / 2 : practicalUnderstanding * 0.92)),
    edgeCases: Math.min(cap, Math.round(mentionsEdgeCases ? Math.min(95, practicalUnderstanding + 6) : Math.max(15, practicalUnderstanding - 10))),
    communication: Math.round(clarity * 0.65 + relevance * 0.35),
  };
};

export const evaluateInterviewAnswer = async ({
  question,
  answerText = "",
  targetRole = "Software Engineer",
  consentToAiProcessing = false,
}) => {
  const cleanAnswer = answerText.trim();
  const expectedConcepts = question.expectedKeyConcepts || [];

  // 2a. Try Semantic LLM Grading when consented & provider configured
  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const stackCriteria = getStackEvaluationCriteria({
      targetRole,
      techStacks: [question.targetSkill || targetRole],
    });
    const systemInstruction = `You are a strict, fair Senior Technical Interviewer grading a candidate's answer.
STACK-SPECIFIC RUBRIC:
- ${stackCriteria}
CRITICAL ANTI-BUZZWORD RULE:
- Detect factually WRONG statements, contradictions, and vague buzzword stuffing.
- A confident, long answer that is technically WRONG or full of buzzwords MUST score LOW on correctness (10–35) and overallQuestionScore (<=40).
- Reward accurate mechanisms, concrete trade-offs, and honest production reasoning.
- Generate EXACTLY 1 adaptive follow-up question probing a specific weakness, misconception, or next-level trade-off in the candidate's answer.
Output strictly valid JSON.`;

    const userPrompt = `TARGET ROLE: ${targetRole}
SKILL: ${question.targetSkill} (${question.questionType}, ${question.difficulty})
QUESTION: ${question.questionText}
EXPECTED KEY CONCEPTS: ${expectedConcepts.join(", ")}
IDEAL OUTLINE: ${question.sampleAnswerOutline || "N/A"}

CANDIDATE ANSWER:
${cleanAnswer.slice(0, 4000)}

Return JSON:
{
  "correctness": 0-100,
  "clarity": 0-100,
  "relevance": 0-100,
  "practicalUnderstanding": 0-100,
  "overallQuestionScore": 0-100,
  "strengths": ["..."],
  "improvements": ["..."],
  "redFlagsDetected": ["Any factual error or buzzword-without-substance issue"],
  "evaluationNotes": "Concise honest verdict citing what was right or wrong",
  "rubric5D": {
    "technicalDepth": 0-100,
    "problemSolving": 0-100,
    "codeQuality": 0-100,
    "edgeCases": 0-100,
    "communication": 0-100
  },
  "followUpQuestion": {
    "questionText": "1 targeted adaptive follow-up question referencing their answer",
    "focusArea": "Exact concept or error being probed",
    "reason": "Why this follow-up was asked"
  }
}`;

    const aiRes = await generateStructuredJson({
      task: "interview_grade",
      systemInstruction,
      userPrompt,
      schema: semanticGradeSchema,
      temperature: 0.15,
    });

    if (aiRes?.data) {
      const { followUpQuestion, rubric5D, ...rubric } = aiRes.data;
      const deliveryMetrics = computeDeliveryMetrics(cleanAnswer, question.questionType);
      const computed5D =
        rubric5D ||
        derive5DRubric({
          ...rubric,
          answerText: cleanAnswer,
          redFlags: rubric.redFlagsDetected || [],
        });
      return {
        evaluation: {
          ...rubric,
          rubric5D: computed5D,
          deliveryMetrics,
          gradingMode: "semantic-llm",
          evaluatedAt: new Date(),
        },
        followUp: {
          questionText: followUpQuestion.questionText,
          focusArea: followUpQuestion.focusArea,
          reason: followUpQuestion.reason,
          userAnswer: null,
          answeredAt: null,
          score: null,
          feedback: "",
        },
      };
    }
  }

  // 2b. Deterministic fallback WITH anti-buzzword & factual-error guard
  const baseEval = deterministicEvaluate({ question, answerText: cleanAnswer });
  const { redFlags, conceptHits } = detectAnswerRedFlags(cleanAnswer, expectedConcepts);

  let { correctness, practicalUnderstanding, relevance, clarity } = baseEval;
  const improvements = [...(baseEval.improvements || [])];

  if (redFlags.length > 0) {
    // Penalize factual errors / buzzword stuffing heavily!
    const penalty = Math.min(55, redFlags.length * 25 + (conceptHits.length === 0 ? 15 : 0));
    correctness = Math.max(10, correctness - penalty);
    practicalUnderstanding = Math.max(10, practicalUnderstanding - Math.round(penalty * 0.7));
    relevance = Math.max(15, relevance - Math.round(penalty * 0.4));
    improvements.unshift(...redFlags);
  }

  const rawOverall = Math.round(
    correctness * 0.35 + practicalUnderstanding * 0.25 + clarity * 0.2 + relevance * 0.2
  );
  const overallQuestionScore = redFlags.length > 0 ? Math.min(40, rawOverall) : rawOverall;

  const missingConcepts = expectedConcepts.filter(
    (c) => !cleanAnswer.toLowerCase().includes(c.toLowerCase())
  );

  const deliveryMetrics = computeDeliveryMetrics(cleanAnswer, question.questionType);
  const rubric5D = derive5DRubric({
    correctness,
    clarity,
    relevance,
    practicalUnderstanding,
    answerText: cleanAnswer,
    redFlags,
  });

  const evaluation = {
    correctness,
    clarity,
    relevance,
    practicalUnderstanding,
    overallQuestionScore,
    rubric5D,
    deliveryMetrics,
    strengths:
      redFlags.length > 0 && conceptHits.length === 0
        ? ["Attempted the question, though core technical concepts need correction."]
        : baseEval.strengths,
    improvements: improvements.slice(0, 5),
    redFlagsDetected: redFlags,
    gradingMode: "deterministic-rubric",
    evaluationNotes:
      redFlags.length > 0
        ? `Score: ${overallQuestionScore}/100 (${redFlags.length} technical/buzzword flag(s) detected). Addressed ${conceptHits.length}/${expectedConcepts.length} core concepts.`
        : `Score: ${overallQuestionScore}/100. Addressed ${conceptHits.length}/${expectedConcepts.length} core concepts.`,
    evaluatedAt: new Date(),
  };

  const followUpDraft = buildDeterministicFollowUp({
    question,
    answerText: cleanAnswer,
    evaluation,
    missingConcepts,
  });

  return {
    evaluation,
    followUp: {
      ...followUpDraft,
      userAnswer: null,
      answeredAt: null,
      score: null,
      feedback: "",
    },
  };
};

// ─── 3. Adaptive Follow-Up Answer Evaluation ──────────────────────────────────

export const evaluateFollowUpAnswer = async ({
  question,
  followUpQuestion,
  answerText = "",
  turnNumber = 1,
  consentToAiProcessing = false,
}) => {
  const cleanAnswer = answerText.trim();
  const canProbeFurther = turnNumber < 3;

  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const aiRes = await generateStructuredJson({
      task: "interview_followup_grade",
      systemInstruction:
        "You are a concise Senior Technical Interviewer grading a follow-up answer. Penalize wrong claims and buzzword stuffing. Return strictly JSON.",
      userPrompt: `ORIGINAL QUESTION: ${question.questionText}
FOLLOW-UP TURN ${turnNumber}/3 (${followUpQuestion.focusArea}): ${followUpQuestion.questionText}
CANDIDATE FOLLOW-UP ANSWER: ${cleanAnswer.slice(0, 2500)}

${
  canProbeFurther
    ? "If the answer is vague, partial (<78/100), or raises an interesting trade-off, also provide 1 concise nextFollowUp probe (otherwise null)."
    : "This is turn 3 (final probe), so nextFollowUp MUST be null."
}
Return JSON: { "score": 0-100, "feedback": "2-3 concrete sentences on accuracy, depth, and what to sharpen.", "nextFollowUp": null | { "questionText": "...", "focusArea": "...", "reason": "..." } }`,
      schema: followUpGradeSchema,
      temperature: 0.15,
    });

    if (aiRes?.data) {
      return {
        score: aiRes.data.score,
        feedback: aiRes.data.feedback,
        nextFollowUp: canProbeFurther ? aiRes.data.nextFollowUp || null : null,
      };
    }
  }

  const { redFlags } = detectAnswerRedFlags(cleanAnswer, [followUpQuestion.focusArea || question.targetSkill]);
  const words = cleanAnswer.split(/\s+/).filter(Boolean).length;
  const mentionsFocus =
    followUpQuestion.focusArea &&
    cleanAnswer.toLowerCase().includes(followUpQuestion.focusArea.toLowerCase());

  let score = words >= 35 ? 76 : words >= 20 ? 68 : words >= 12 ? 55 : 35;
  if (mentionsFocus) score += 14;
  if (redFlags.length > 0) score -= 35;
  score = Math.max(10, Math.min(95, score));

  const feedback =
    redFlags.length > 0
      ? `Follow-up still shows a technical issue: ${redFlags[0]}`
      : mentionsFocus
      ? `Directly addressed "${followUpQuestion.focusArea}" with ${words} words. ${words < 35 ? "Add a quick production trade-off or example to make it interview-ready." : "Strong, grounded follow-up response."}`
      : `Good effort (${words} words). Try tying your follow-up directly back to "${followUpQuestion.focusArea || question.targetSkill}" with a concrete failure mode or metric.`;

  let nextFollowUp = null;
  if (canProbeFurther && (score < 78 || words < 28)) {
    const missing = (question.expectedKeyConcepts || []).filter(
      (c) => !cleanAnswer.toLowerCase().includes(c.toLowerCase())
    );
    const probeConcept = missing[0] || "failure modes and latency trade-offs";
    nextFollowUp =
      turnNumber === 1
        ? {
            questionText: `Let's dig one level deeper on ${question.targetSkill}: how does ${probeConcept} behave under edge-case load or failure?`,
            focusArea: `Turn 2 Probe: ${probeConcept}`,
            reason: "Testing edge-case depth after your initial follow-up.",
          }
        : {
            questionText: `Final quick check on ${question.targetSkill}: what observable metric or test would you put in place to verify this in production?`,
            focusArea: "Turn 3 Probe: Verification & Metrics",
            reason: "Closing the deep dive with production observability.",
          };
  }

  return { score, feedback, nextFollowUp };
};

// ─── 4. Interviewer Hint & Question Rephrase Helpers (Phase 2) ────────────────

const hintSchema = z.object({
  hintText: z.string().trim().min(10).max(400),
});

const rephraseSchema = z.object({
  rephrasedText: z.string().trim().min(15).max(800),
});

export const generateQuestionHint = async ({
  question,
  hintsUsed = 0,
  targetRole = "Software Engineer",
  consentToAiProcessing = false,
}) => {
  const concepts = question.expectedKeyConcepts || [];
  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const aiRes = await generateStructuredJson({
      task: "interview_followup_grade",
      systemInstruction:
        "You are a supportive human interviewer giving a subtle 1-2 sentence hint without revealing the full answer.",
      userPrompt: `ROLE: ${targetRole}
QUESTION (${question.targetSkill}): ${question.questionText}
KEY CONCEPTS TO NUDGE TOWARD: ${concepts.slice(0, 4).join(", ")}
HINT NUMBER: ${hintsUsed + 1}
Return JSON: { "hintText": "Subtle interviewer nudge (no full solution)" }`,
      schema: hintSchema,
      temperature: 0.35,
    });
    if (aiRes?.data?.hintText) {
      return aiRes.data.hintText;
    }
  }

  const targetConcept = concepts[hintsUsed % Math.max(1, concepts.length)] || question.targetSkill;
  return hintsUsed === 0
    ? `Think about how ${targetConcept} works under the hood here, and what trade-off or failure mode happens first.`
    : `Focus on connecting "${targetConcept}" to a concrete real-world edge case or mechanism in ${question.targetSkill}.`;
};

export const rephraseInterviewQuestion = async ({
  question,
  targetRole = "Software Engineer",
  consentToAiProcessing = false,
}) => {
  if (consentToAiProcessing && isAnyAiProviderConfigured()) {
    const aiRes = await generateStructuredJson({
      task: "interview_followup_grade",
      systemInstruction:
        "You are a clear human interviewer rephrasing the exact same question in plain, conversational spoken English without changing its technical scope.",
      userPrompt: `ROLE: ${targetRole}
ORIGINAL QUESTION: ${question.questionText}
Return JSON: { "rephrasedText": "Conversational rephrasing of the same question" }`,
      schema: rephraseSchema,
      temperature: 0.3,
    });
    if (aiRes?.data?.rephrasedText) {
      return aiRes.data.rephrasedText;
    }
  }

  return `In plain terms for a ${targetRole} interview: ${question.questionText.replace(/^[^:]+:\s*/, "")} Walk me through how you would approach this step by step.`;
};
