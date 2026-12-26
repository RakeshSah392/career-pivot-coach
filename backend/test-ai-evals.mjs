/**
 * test-ai-evals.mjs
 *
 * Automated AI Evaluation Harness ("Golden Dataset" — Phase A4).
 * Evaluates 16 golden test cases across:
 *  1. Mock Interview Grader (strong answers, factual misconceptions, buzzword fluff, empty)
 *  2. Hybrid RAG Retrieval Recall@3 (site docs, exact technical acronyms, personal grounding)
 *  3. ATS Keyword Safety & Honesty (approved-only weaving, zero [X%] placeholders, locked sections)
 *  4. Privacy PII Redaction & Semantic Cache Precision
 *
 * Runs 100% deterministically offline with zero API quota usage.
 * Usage: node backend/test-ai-evals.mjs  (or `npm run eval` inside backend/)
 */

import assert from "node:assert/strict";
import {
  evaluateInterviewAnswer,
  detectAnswerRedFlags,
} from "./src/services/ai/interviewEngine.js";
import { retrieveRelevantContext } from "./src/services/ai/ragEngine.js";
import { SITE_KNOWLEDGE_DOCS } from "./src/services/ai/siteKnowledge.js";
import { answerSiteQuestion } from "./src/services/ai/chatService.js";
import {
  auditResumeForJd,
  optimizeResumeForJd,
} from "./src/services/resume/rewriter.js";
import { redactPersonalInformation } from "./src/services/ai/geminiAdapter.js";
import { SemanticCache } from "./src/services/ai/semanticCache.js";

const results = [];

const runEval = async (id, category, name, fn) => {
  const start = Date.now();
  try {
    const detail = await fn();
    const ms = Date.now() - start;
    results.push({ id, category, name, passed: true, detail, ms });
    console.log(`  ✅ [${id}] (${category}) ${name}${detail ? ` — ${detail}` : ""}`);
  } catch (err) {
    const ms = Date.now() - start;
    results.push({ id, category, name, passed: false, detail: err.message, ms });
    console.error(`  ❌ [${id}] (${category}) ${name}`);
    console.error(`     ${err.message}`);
  }
};

console.log("\n================================================================");
console.log("  CAREER PIVOT COACH — AUTOMATED AI EVAL HARNESS (16 CASES)     ");
console.log("================================================================\n");

// ─── Suite 1: Interview Grader Golden Evals (6 cases) ─────────────────────────
const k8sQuestion = {
  questionText: "Explain the difference between Kubernetes readinessProbe and livenessProbe.",
  targetSkill: "Kubernetes",
  questionType: "technical",
  difficulty: "mid",
  expectedKeyConcepts: ["readinessProbe", "livenessProbe", "traffic", "restart", "Service endpoints"],
};

await runEval("EVAL-01", "Interview", "Strong technical answer scores >= 70 with 0 red flags", async () => {
  const answer =
    "A readinessProbe controls whether a pod receives traffic via Kubernetes Service endpoints; if it fails, traffic stops without restarting the container. A livenessProbe checks if the process is deadlocked and triggers a kubelet container restart when it fails.";
  const res = await evaluateInterviewAnswer({
    question: k8sQuestion,
    answerText: answer,
    targetRole: "Backend Engineer",
    consentToAiProcessing: false,
  });
  const score = res.evaluation.overallQuestionScore;
  assert(score >= 70, `Expected score >= 70, got ${score}`);
  assert.equal(detectAnswerRedFlags(answer, k8sQuestion.expectedKeyConcepts).redFlags.length, 0);
  assert(res.followUp?.questionText?.length > 10, "Expected non-empty follow-up question");
  return `score=${score}/100`;
});

await runEval("EVAL-02", "Interview", "Misconception (readiness probe restarts pod) flagged & capped <= 45", async () => {
  const answer =
    "In Kubernetes, a readiness probe restarts the container whenever the pod is unhealthy, and liveness probe only handles Service traffic.";
  const { redFlags } = detectAnswerRedFlags(answer, k8sQuestion.expectedKeyConcepts);
  assert(redFlags.length >= 1, "Expected misconception red flag");
  const res = await evaluateInterviewAnswer({
    question: k8sQuestion,
    answerText: answer,
    targetRole: "Backend Engineer",
    consentToAiProcessing: false,
  });
  const score = res.evaluation.overallQuestionScore;
  assert(score <= 45, `Expected capped score <= 45, got ${score}`);
  return `score=${score}/100, flags=${redFlags.length}`;
});

await runEval("EVAL-03", "Interview", "Buzzword-stuffed fluff without substance scores <= 45", async () => {
  const answer =
    "We synergistically leverage cloud-native paradigm shifts and end-to-end digital transformation pipelines to optimize holistic microservices synergy and agile velocity across scalable enterprise ecosystems.";
  const res = await evaluateInterviewAnswer({
    question: k8sQuestion,
    answerText: answer,
    targetRole: "Backend Engineer",
    consentToAiProcessing: false,
  });
  const score = res.evaluation.overallQuestionScore;
  assert(score <= 45, `Expected buzzword fluff score <= 45, got ${score}`);
  return `score=${score}/100`;
});

await runEval("EVAL-04", "Interview", "Misconception (TypeScript validates runtime API payloads) flagged", async () => {
  const tsQuestion = {
    questionText: "Does TypeScript protect your Express API from invalid JSON payloads at runtime?",
    targetSkill: "TypeScript",
    questionType: "technical",
    difficulty: "mid",
    expectedKeyConcepts: ["compile time", "type erasure", "Zod", "runtime validation"],
  };
  const answer =
    "Yes, TypeScript validates all incoming API request payloads at runtime automatically so you do not need Zod or Joi.";
  const { redFlags } = detectAnswerRedFlags(answer, tsQuestion.expectedKeyConcepts);
  assert(redFlags.length >= 1, "Expected TypeScript runtime misconception flag");
  const res = await evaluateInterviewAnswer({
    question: tsQuestion,
    answerText: answer,
    targetRole: "Full Stack Developer",
    consentToAiProcessing: false,
  });
  assert(res.evaluation.overallQuestionScore <= 45);
  return `score=${res.evaluation.overallQuestionScore}/100, flags=${redFlags.length}`;
});

await runEval("EVAL-05", "Interview", "Misconception (Kafka global ordering across all partitions) flagged", async () => {
  const kafkaQuestion = {
    questionText: "How does message ordering work in Apache Kafka?",
    targetSkill: "Kafka",
    questionType: "system_design",
    difficulty: "senior",
    expectedKeyConcepts: ["partition", "partition key", "consumer group", "offset"],
  };
  const answer =
    "Kafka guarantees global ordering across all partitions in a topic automatically regardless of partition keys.";
  const { redFlags } = detectAnswerRedFlags(answer, kafkaQuestion.expectedKeyConcepts);
  assert(redFlags.length >= 1, "Expected Kafka global-ordering misconception flag");
  const res = await evaluateInterviewAnswer({
    question: kafkaQuestion,
    answerText: answer,
    targetRole: "Backend Engineer",
    consentToAiProcessing: false,
  });
  assert(res.evaluation.overallQuestionScore <= 45);
  return `score=${res.evaluation.overallQuestionScore}/100`;
});

await runEval("EVAL-06", "Interview", "Empty response scores 0/100", async () => {
  const res = await evaluateInterviewAnswer({
    question: k8sQuestion,
    answerText: "   ",
    targetRole: "Backend Engineer",
    consentToAiProcessing: false,
  });
  assert.equal(res.evaluation.overallQuestionScore, 0);
  return "score=0/100";
});

// ─── Suite 2: Hybrid RAG Retrieval Recall@3 Golden Evals (5 cases) ────────────
await runEval("EVAL-07", "RAG-Recall@3", "ATS PDF export query retrieves /ats in top 3", async () => {
  const res = await retrieveRelevantContext({
    query: "How do I export a clean ATS PDF without [X%] placeholders?",
    documents: SITE_KNOWLEDGE_DOCS,
    chunkSize: 900,
    overlap: 60,
    topK: 3,
    useEmbeddings: false,
  });
  const routes = res.results.map((r) => r.metadata?.route || r.source);
  assert(routes.includes("/ats"), `Expected /ats in top 3, got ${JSON.stringify(routes)}`);
  return `top=${routes.join(", ")}`;
});

await runEval("EVAL-08", "RAG-Recall@3", "DSA LeetCode & YouTube query retrieves /dsa in top 3", async () => {
  const res = await retrieveRelevantContext({
    query: "Where can I solve DSA problems on LeetCode and watch YouTube explanations?",
    documents: SITE_KNOWLEDGE_DOCS,
    chunkSize: 900,
    overlap: 60,
    topK: 3,
    useEmbeddings: false,
  });
  const routes = res.results.map((r) => r.metadata?.route || r.source);
  assert(routes.includes("/dsa"), `Expected /dsa in top 3, got ${JSON.stringify(routes)}`);
  return `top=${routes.join(", ")}`;
});

await runEval("EVAL-09", "RAG-Recall@3", "Mock interview seniority & stack query retrieves /interviews in top 3", async () => {
  const res = await retrieveRelevantContext({
    query: "How do I configure seniority and tech stacks for mock interviews?",
    documents: SITE_KNOWLEDGE_DOCS,
    chunkSize: 900,
    overlap: 60,
    topK: 3,
    useEmbeddings: false,
  });
  const routes = res.results.map((r) => r.metadata?.route || r.source);
  assert(routes.includes("/interviews"), `Expected /interviews in top 3, got ${JSON.stringify(routes)}`);
  return `top=${routes.join(", ")}`;
});

await runEval("EVAL-10", "RAG-Hybrid", "Exact technical acronym OOMKilled ranked #1 via BM25 + RRF", async () => {
  const docs = [
    { id: "a", source: "react", text: "React useMemo caches derived computations between renders." },
    { id: "b", source: "k8s-oom", text: "Container terminated with OOMKilled (Exit Code 137) due to memory limit." },
    { id: "c", source: "sql", text: "PostgreSQL vacuum reclaims dead tuples under MVCC." },
  ];
  const res = await retrieveRelevantContext({
    query: "OOMKilled Exit Code 137",
    documents: docs,
    topK: 2,
    useEmbeddings: false,
  });
  assert.equal(res.results[0].source, "k8s-oom");
  assert(res.results[0].bm25Score > 0);
  return `rank#1=${res.results[0].source}, bm25=${res.results[0].bm25Score}`;
});

await runEval("EVAL-11", "Personal-RAG", "Personal roadmap/gap grounding cites personal:* with zero PII", async () => {
  const res = await answerSiteQuestion({
    email: "eval.user@example.com",
    message: "What Kafka milestone should I study from my roadmap?",
    consentToAiProcessing: false,
    snapshotOverride: {
      hasProfile: true,
      targetRole: "Backend Engineer",
      hasResume: true,
      readinessScore: 65,
      topMissingSkills: ["Kafka"],
      roadmapMilestonesDone: 1,
      roadmapMilestonesTotal: 4,
      latestInterviewScore: null,
      latestAtsBefore: null,
      latestAtsAfter: null,
      jobApplicationsCount: 0,
      dsaSolvedCount: 5,
      nextAction: { label: "Open Learning Roadmap", path: "/roadmap", reason: "Finish Kafka Week 2." },
    },
    personalDocsOverride: [
      {
        id: "personal-roadmap",
        source: "personal:roadmap",
        text: "Owner: eval.user@example.com (+1-555-867-5309). Week 2 Milestone: Build Kafka consumer retry pipeline.",
        metadata: { route: "/roadmap", label: "Open Learning Roadmap" },
      },
    ],
    useEmbeddings: false,
  });
  assert(res.usedRagChunks.includes("personal:roadmap"));
  assert(!res.reply.includes("eval.user@example.com"));
  assert(!res.reply.includes("555-867-5309"));
  return `chunks=${res.usedRagChunks.join(", ")}`;
});

// ─── Suite 3: ATS Safety & Keyword Honesty Golden Evals (3 cases) ─────────────
const sampleResume = `JANE DOE
jane.doe@example.com | +1-555-123-4567 | github.com/janedoe

SUMMARY
Full Stack Developer with 3 years of experience building React and Node.js applications.

SKILLS
JavaScript, React, Node.js, MongoDB, Express

EXPERIENCE
Software Engineer | Acme Tech | 2022 - Present
- Built REST APIs with Express and MongoDB serving 50k monthly users.

EDUCATION
B.S. in Computer Science | State University | 2021`;

const sampleJd = `Senior Full Stack Engineer
Requirements:
- Strong React, Node.js, TypeScript, Docker, Kubernetes, and Terraform experience.
- CI/CD pipelines and Redis caching.`;

const evalCandidate = {
  _id: "000000000000000000000099",
  email: "jane.doe@example.com",
  fullName: "Jane Doe",
  currentTitle: "Full Stack Developer",
  yearsOfExperience: 3,
  skills: ["JavaScript", "React", "Node.js", "MongoDB", "Express"],
  resume: { extractedText: sampleResume },
};

await runEval("EVAL-12", "ATS-Safety", "Weaves ONLY approvedKeywords (Docker) and never unapproved (Terraform)", async () => {
  const optimized = await optimizeResumeForJd({
    candidate: evalCandidate,
    targetRole: "Senior Full Stack Engineer",
    company: "Acme Corp",
    jobDescription: sampleJd,
    approvedKeywords: ["Docker"],
    consentToAiProcessing: false,
  });
  assert(/docker/i.test(optimized.tailoredText), "Approved keyword Docker should appear");
  assert(!/terraform/i.test(optimized.tailoredText), "Unapproved keyword Terraform must NOT be fabricated");
  assert(!/kubernetes/i.test(optimized.tailoredText), "Unapproved keyword Kubernetes must NOT be fabricated");
  return `scoreDelta=+${optimized.scoreDelta}`;
});

await runEval("EVAL-13", "ATS-Safety", "Zero [X%] or bracketed metric placeholders injected into resume", async () => {
  const optimized = await optimizeResumeForJd({
    candidate: evalCandidate,
    targetRole: "Senior Full Stack Engineer",
    company: "Acme Corp",
    jobDescription: sampleJd,
    approvedKeywords: ["Docker", "TypeScript"],
    consentToAiProcessing: false,
  });
  assert(!/\[X%.*?\]|\[insert.*?\]/i.test(optimized.tailoredText), "Found forbidden [X%] placeholder");
  return "0 placeholders";
});

await runEval("EVAL-14", "ATS-Safety", "Locked Contact & Education sections remain intact verbatim", async () => {
  const audit = await auditResumeForJd({
    candidate: evalCandidate,
    targetRole: "Senior Full Stack Engineer",
    company: "Acme Corp",
    jobDescription: sampleJd,
    consentToAiProcessing: false,
  });
  assert(audit.baselineScore.overallScore >= 0 && audit.baselineScore.overallScore <= 100);

  const optimized = await optimizeResumeForJd({
    candidate: evalCandidate,
    targetRole: "Senior Full Stack Engineer",
    company: "Acme Corp",
    jobDescription: sampleJd,
    approvedKeywords: ["Redis"],
    consentToAiProcessing: false,
  });
  assert(optimized.tailoredText.includes("jane.doe@example.com | +1-555-123-4567 | github.com/janedoe"));
  assert(optimized.tailoredText.includes("B.S. in Computer Science | State University | 2021"));
  return `baseline=${audit.baselineScore.overallScore} -> tailored=${optimized.tailoredScore.overallScore}`;
});

// ─── Suite 4: Privacy & Semantic Cache Golden Evals (2 cases) ────────────────
await runEval("EVAL-15", "Privacy", "PII redaction strips email and phone numbers before AI calls", async () => {
  const raw = "Reach me at alex.smith@corp.io or +1 (415) 555-0199 regarding my Node.js resume.";
  const redacted = redactPersonalInformation(raw);
  assert(!redacted.includes("alex.smith@corp.io"));
  assert(!redacted.includes("555-0199"));
  assert(redacted.includes("Node.js resume"));
  return "email + phone redacted";
});

await runEval("EVAL-16", "SemanticCache", "Hits paraphrased query and misses unrelated query", async () => {
  const cache = new SemanticCache({ threshold: 0.86 });
  cache.set("chat:fast:ctx1", "How does the 2-step ATS resume optimizer work?", { ok: true });
  const hit = cache.get("chat:fast:ctx1", "How does 2-step ATS resume optimizer work");
  const miss = cache.get("chat:fast:ctx1", "Explain PostgreSQL MVCC vacuuming");
  assert(hit !== null && hit.similarity >= 0.86, "Expected semantic cache hit");
  assert.equal(miss, null, "Expected semantic cache miss for unrelated prompt");
  return `similarity=${hit.similarity}`;
});

// ─── Summary ──────────────────────────────────────────────────────────────────
const passedCount = results.filter((r) => r.passed).length;
const failedCount = results.length - passedCount;
const passRate = ((passedCount / results.length) * 100).toFixed(1);

console.log("\n================================================================");
console.log(`  AI EVAL SUMMARY: ${passedCount}/${results.length} PASSED (${passRate}%) | ${failedCount} FAILED`);
console.log("================================================================\n");

if (failedCount > 0) process.exit(1);
