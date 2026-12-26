/**
 * test-dsa-tiers-interviews.mjs
 *
 * Comprehensive automated verification for:
 * 1. Tiered DSA Lab (Prerequisites + Beginner 250 / Intermediate 400 / Senior 500)
 * 2. Zero duplicates & zero near-duplicates within every tier
 * 3. Valid HTTPS links & zero fabricated YouTube watch?v= IDs
 * 4. Role-Specific Interview Challenges + Recovery Playbook integrity
 * 5. Strict role-scoped Mock Interview question generation (zero AWS/Docker leakage!)
 */

import assert from "node:assert/strict";
import {
  DSA_TIERS,
  BIG_O_TABLE,
  CONSTRAINT_GUIDE,
  SPACE_COMPLEXITY_TIPS,
  SOLVING_PATTERNS,
  loadDsaTier,
} from "../frontend/src/data/dsaTiers/index.js";
import {
  CHALLENGE_STACKS,
  CHALLENGE_CATEGORIES,
  COMMON_CHALLENGES,
  STACK_CHALLENGES,
  ALL_CHALLENGES,
  RECOVERY_PLAYBOOK,
  getChallengesForStack,
} from "../frontend/src/data/interviewChallenges/index.js";
import { generateQuestionsForSession } from "./src/services/ai/interviewQuestionBank.js";
import { generateInterviewQuestions } from "./src/services/ai/interviewEngine.js";
import { createSessionSchema } from "./src/utils/interviewValidation.js";

let passed = 0;
let failed = 0;

const test = async (name, fn) => {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}\n        ${err.message}`);
  }
};

const normTitle = (t) =>
  t
    .replace(/\([^)]*\)/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

console.log("\n=== DSA Tiers, Interview Challenges & Role-Strict Mocks ===\n");

await test("Prerequisites guide has Big-O table, constraint rules, space tips & 13 multi-line templates", () => {
  assert.ok(BIG_O_TABLE.length >= 8, `Expected >=8 Big-O rows, got ${BIG_O_TABLE.length}`);
  assert.ok(CONSTRAINT_GUIDE.length >= 6, "Expected >=6 constraint rules");
  assert.ok(SPACE_COMPLEXITY_TIPS.length >= 5, "Expected >=5 space tips");
  assert.ok(SOLVING_PATTERNS.length >= 13, `Expected >=13 patterns, got ${SOLVING_PATTERNS.length}`);
  for (const row of BIG_O_TABLE) {
    assert.ok(row.complexity && row.name && row.example && row.maxN, `Invalid BIG_O_TABLE row: ${JSON.stringify(row)}`);
  }
  for (const item of CONSTRAINT_GUIDE) {
    assert.ok(item.constraint && item.hint, `Invalid CONSTRAINT_GUIDE row: ${JSON.stringify(item)}`);
  }
  for (const tip of SPACE_COMPLEXITY_TIPS) {
    assert.ok(tip.concept && tip.note, `Invalid SPACE_COMPLEXITY_TIPS row: ${JSON.stringify(tip)}`);
  }
  for (const p of SOLVING_PATTERNS) {
    assert.ok(p.template.includes("\n"), `Pattern ${p.name} template must be multi-line`);
  }
});

await test("Tier counts match exact targets: Beginner 250, Intermediate 400, Senior 500 (1,150 total)", async () => {
  assert.equal(DSA_TIERS.length, 3);
  const beginner = await loadDsaTier("beginner");
  const intermediate = await loadDsaTier("intermediate");
  const senior = await loadDsaTier("senior");

  assert.equal(beginner.length, 250, `Beginner expected 250, got ${beginner.length}`);
  assert.equal(intermediate.length, 400, `Intermediate expected 400, got ${intermediate.length}`);
  assert.equal(senior.length, 500, `Senior expected 500, got ${senior.length}`);
});

await test("Every DSA tier has zero duplicate IDs, zero duplicate titles, zero near-duplicates & valid HTTPS links", async () => {
  for (const tierKey of ["beginner", "intermediate", "senior"]) {
    const items = await loadDsaTier(tierKey);
    const ids = new Set();
    const norms = new Map();

    for (const p of items) {
      assert.ok(!ids.has(p.id), `Duplicate id ${p.id} in ${tierKey}`);
      ids.add(p.id);

      const nk = normTitle(p.title);
      assert.ok(!norms.has(nk), `Near-duplicate in ${tierKey}: "${norms.get(nk)}" vs "${p.title}"`);
      norms.set(nk, p.title);

      assert.ok(p.practiceUrl.startsWith("https://"), `Invalid practiceUrl on ${p.title}`);
      assert.ok(p.videoUrl.startsWith("https://"), `Invalid videoUrl on ${p.title}`);
      assert.ok(!p.videoUrl.includes("watch?v="), `Fabricated watch?v= URL forbidden on ${p.title}`);
      assert.ok(p.keyIdea && p.keyIdea.length >= 10, `Missing keyIdea on ${p.title}`);
    }
  }
});

await test("Interview Challenges bank has unique IDs, all 12 stacks, 7 categories & multi-line code", () => {
  assert.equal(CHALLENGE_STACKS.length, 12);
  assert.equal(CHALLENGE_CATEGORIES.length, 8); // All + 7 categories
  const ids = new Set();
  for (const c of ALL_CHALLENGES) {
    assert.ok(!ids.has(c.id), `Duplicate challenge ID: ${c.id}`);
    ids.add(c.id);
    if (c.code) assert.ok(c.code.includes("\n"), `Challenge ${c.id} code should be multi-line`);
    if (c.fixCode) assert.ok(c.fixCode.includes("\n"), `Challenge ${c.id} fixCode should be multi-line`);
  }
  for (const s of CHALLENGE_STACKS) {
    const rows = STACK_CHALLENGES.filter((c) => c.stack === s.id);
    assert.ok(rows.length >= 4, `Stack ${s.id} expected >=4 challenges, got ${rows.length}`);
  }
  const mernAll = getChallengesForStack("mern", "all");
  assert.ok(mernAll.length >= 12 + COMMON_CHALLENGES.length, "MERN + Common should combine cleanly");
  assert.ok(RECOVERY_PLAYBOOK.whenYouDontKnowScripts.length >= 5, "Expected >=5 recovery scripts");
  assert.ok(RECOVERY_PLAYBOOK.introFormula.length === 4, "Expected 4-step intro formula");
  assert.ok(RECOVERY_PLAYBOOK.phrasesToAvoid.length >= 5, "Expected >=5 phrases to avoid");
});

await test("Mock Interview: MERN + Fresher/Junior gets ZERO AWS/Docker/K8s/CI-CD/Kafka leakage", () => {
  const qs = generateQuestionsForSession({
    targetRole: "MERN Stack Developer",
    techStacks: ["MERN", "React", "Node.js"],
    seniority: "junior",
    interviewType: "technical",
    questionCount: 6,
  });
  assert.equal(qs.length, 6);
  const leaked = qs.filter((q) =>
    ["aws", "docker", "kubernetes", "ci/cd", "kafka"].includes(q.targetSkill.toLowerCase())
  );
  assert.equal(leaked.length, 0, `Unexpected cloud leakage in MERN interview: ${leaked.map((q) => q.targetSkill).join(", ")}`);
  assert.ok(qs.some((q) => q.difficulty === "entry"), "Junior MERN session should prioritize entry-level fundamentals");
});

await test("Mock Interview: React Frontend & SQL interviews stay strictly scoped without cloud leakage", () => {
  const feQs = generateQuestionsForSession({
    targetRole: "React Frontend Developer",
    techStacks: ["React"],
    seniority: "junior",
    interviewType: "technical",
    questionCount: 5,
  });
  const feLeaked = feQs.filter((q) =>
    ["aws", "docker", "kubernetes", "ci/cd", "kafka", "microservices"].includes(q.targetSkill.toLowerCase())
  );
  assert.equal(feLeaked.length, 0, `Unexpected cloud leakage in React interview: ${feLeaked.map((q) => q.targetSkill).join(", ")}`);

  const sqlQs = generateQuestionsForSession({
    targetRole: "SQL Database Engineer",
    techStacks: ["SQL"],
    seniority: "mid",
    interviewType: "technical",
    questionCount: 4,
  });
  const sqlLeaked = sqlQs.filter((q) =>
    ["aws", "docker", "kubernetes", "ci/cd", "kafka"].includes(q.targetSkill.toLowerCase())
  );
  assert.equal(sqlLeaked.length, 0, `Unexpected cloud leakage in SQL interview: ${sqlLeaked.map((q) => q.targetSkill).join(", ")}`);
});

await test("Mock Interview: Cloud/DevOps sessions DO include requested AWS/Docker/K8s & avoid repeats", () => {
  const s1 = generateQuestionsForSession({
    targetRole: "Senior Cloud Platform Engineer",
    techStacks: ["AWS", "Docker", "Kubernetes"],
    seniority: "senior",
    interviewType: "technical",
    questionCount: 3,
  });
  assert.equal(s1.length, 3);
  assert.ok(s1.some((q) => q.targetSkill === "AWS"));
  assert.ok(s1.some((q) => q.targetSkill === "Docker"));
  assert.ok(s1.some((q) => q.targetSkill === "Kubernetes"));

  const s2 = generateQuestionsForSession({
    targetRole: "Senior Cloud Platform Engineer",
    techStacks: ["AWS", "Docker", "Kubernetes"],
    seniority: "senior",
    interviewType: "technical",
    questionCount: 3,
    avoidQuestionTexts: s1.map((q) => q.questionText),
  });
  const s1Set = new Set(s1.map((q) => q.questionText));
  for (const q of s2) {
    assert.ok(!s1Set.has(q.questionText), `Session 2 repeated question: ${q.questionText}`);
  }
});

await test("Mock Interview: stale Cloud gapSkills NEVER leak into MERN/React & 10/20/30-Q shuffled multi-type rounds work", async () => {
  for (const count of [10, 20, 30]) {
    const parsed = createSessionSchema.safeParse({
      targetRole: "React Frontend Developer",
      techStacks: ["React"],
      seniority: "junior",
      questionCount: count,
    });
    assert.ok(parsed.success, `createSessionSchema should accept questionCount=${count}`);
  }

  const mernRes = await generateInterviewQuestions({
    targetRole: "mern stack developer",
    gapSkills: ["AWS", "Docker", "Kubernetes", "CI/CD", "Microservices"],
    seniority: "junior",
    questionCount: 20,
    consentToAiProcessing: false,
  });
  assert.equal(mernRes.questions.length, 20);
  const leaked = mernRes.questions.filter((q) =>
    ["aws", "docker", "kubernetes", "ci/cd", "microservices"].includes(q.targetSkill.toLowerCase())
  );
  assert.equal(leaked.length, 0, `Stale cloud gapSkills leaked: ${leaked.map((q) => q.targetSkill).join(", ")}`);

  const categories = new Set(mernRes.questions.map((q) => q.sectionCategory).filter(Boolean));
  assert.ok(categories.size >= 4, `Expected >=4 mixed question categories, got ${Array.from(categories).join(", ")}`);
  assert.equal(mernRes.questions[0].difficulty, "entry", "Junior session should start with entry basics first");

  // Running a second 30-Q React session avoiding the first 20 must return 30 completely fresh questions!
  const react1 = await generateInterviewQuestions({
    targetRole: "React Frontend Developer",
    techStacks: ["React", "JavaScript", "HTML & CSS"],
    seniority: "junior",
    questionCount: 30,
    consentToAiProcessing: false,
  });
  assert.equal(react1.questions.length, 30);

  const react2 = await generateInterviewQuestions({
    targetRole: "React Frontend Developer",
    techStacks: ["React", "JavaScript", "HTML & CSS"],
    seniority: "junior",
    questionCount: 30,
    avoidQuestionTexts: react1.questions.map((q) => q.questionText),
    consentToAiProcessing: false,
  });
  assert.equal(react2.questions.length, 30);
  const r1Texts = new Set(react1.questions.map((q) => q.questionText));
  for (const q of react2.questions) {
    assert.ok(!r1Texts.has(q.questionText), `React session 2 repeated: ${q.questionText}`);
  }
});

console.log(`\nSummary: ${passed} PASSED, ${failed} FAILED\n`);
if (failed > 0) process.exit(1);
