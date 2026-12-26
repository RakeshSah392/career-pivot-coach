/**
 * Phase 5 Verification Suite:
 * - Multi-stack & seniority mock interview schemas + non-repeating generation
 * - Dynamic AI game round endpoint + code_snake GameStats support
 * - Fisher-Yates shuffle + non-repeat game components + InterviewPage UI checks
 *
 * Run: node backend/test-phase5-interviews-games.mjs
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSessionSchema, SENIORITY_LEVELS } from './src/utils/interviewValidation.js';
import {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  evaluateFollowUpAnswer,
  generateQuestionHint,
  rephraseInterviewQuestion,
  computeDeliveryMetrics,
} from './src/services/ai/interviewEngine.js';
import { transcribeAudioWithGroq } from './src/services/ai/speechService.js';
import { executeCodeSchema } from './src/services/codeRunner.js';
import interviewRoutes from './src/routes/interview.routes.js';
import { getRedisStatus } from './src/config/redis.js';
import { createHybridRateLimitStore } from './src/middleware/redisRateLimitStore.js';
import { aiCache } from './src/services/cache.js';
import {
  inferTopicAndSubtopic,
  getStackEvaluationCriteria,
} from './src/services/ai/stackTaxonomy.js';
import { pickShuffledStackQuestions } from './src/services/ai/stackInterviewPool.js';
import InterviewSession from './src/models/InterviewSession.js';
import GameStats from './src/models/GameStats.js';
import { GAME_IDS, generateFreshGameRound } from './src/services/practiceService.js';
import practiceRoutes from './src/routes/practice.routes.js';
import {
  shuffleArray,
  pickNonRepeatingItems,
} from '../frontend/src/components/games/shuffle.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  ✅ [PASS] ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  ❌ [FAIL] ${name}`);
    console.error(`     ${err.message}`);
  }
}

console.log('\n========================================================');
console.log('  PHASE 5 VERIFICATION: INTERVIEWS & ARCADE MINI-GAMES  ');
console.log('========================================================\n');

await check('createSessionSchema validates techStacks, seniority, and consentToAiProcessing', () => {
  const valid = createSessionSchema.parse({
    interviewType: 'technical',
    questionCount: 4,
    targetRole: 'Senior Full-Stack Engineer',
    techStacks: ['React', 'Node.js', 'PostgreSQL'],
    seniority: 'senior',
    consentToAiProcessing: true,
  });
  assert.deepEqual(valid.techStacks, ['React', 'Node.js', 'PostgreSQL']);
  assert.equal(valid.seniority, 'senior');
  assert.equal(valid.consentToAiProcessing, true);
  assert.deepEqual(SENIORITY_LEVELS, ['junior', 'mid', 'senior', 'staff']);

  const badSeniority = createSessionSchema.safeParse({ seniority: 'principal' });
  assert.equal(badSeniority.success, false, 'Invalid seniority must fail');

  const tooManyStacks = createSessionSchema.safeParse({
    techStacks: Array.from({ length: 13 }, (_, i) => `Stack${i}`),
  });
  assert.equal(tooManyStacks.success, false, 'More than 12 tech stacks must fail');
});

await check('InterviewSession schema includes techStacks and seniority fields', () => {
  assert.ok(InterviewSession.schema.path('techStacks'), 'Missing techStacks path');
  assert.ok(InterviewSession.schema.path('seniority'), 'Missing seniority path');
  assert.deepEqual(
    InterviewSession.schema.path('seniority').enumValues,
    ['junior', 'mid', 'senior', 'staff']
  );
});

await check('Back-to-back sessions with same techStacks never repeat questions', async () => {
  const session1 = await generateInterviewQuestions({
    techStacks: ['React', 'Node.js', 'PostgreSQL'],
    seniority: 'senior',
    targetRole: 'Senior Full-Stack Engineer',
    interviewType: 'technical',
    questionCount: 4,
    avoidQuestionTexts: [],
    consentToAiProcessing: false,
  });

  const firstTexts = session1.questions.map((q) => q.questionText);
  assert.equal(firstTexts.length, 4);

  const session2 = await generateInterviewQuestions({
    techStacks: ['React', 'Node.js', 'PostgreSQL'],
    seniority: 'senior',
    targetRole: 'Senior Full-Stack Engineer',
    interviewType: 'technical',
    questionCount: 4,
    avoidQuestionTexts: firstTexts,
    consentToAiProcessing: false,
  });

  const secondTexts = session2.questions.map((q) => q.questionText);
  assert.equal(secondTexts.length, 4);

  const overlap = secondTexts.filter((t) => firstTexts.includes(t));
  assert.equal(
    overlap.length,
    0,
    `Expected zero repeated questions across consecutive sessions, found: ${overlap.join(' | ')}`
  );
});

await check('GAME_IDS, GameStats enum, and /games/:gameId/round route include code_snake', async () => {
  assert.ok(GAME_IDS.includes('code_snake'), 'GAME_IDS missing code_snake');
  const enumValues = GameStats.schema.path('games').schema.path('gameId').enumValues;
  assert.ok(enumValues.includes('code_snake'), 'GameStats enum missing code_snake');

  const routePaths = practiceRoutes.stack
    .filter((layer) => layer.route)
    .map((layer) => `${Object.keys(layer.route.methods)[0].toUpperCase()} ${layer.route.path}`);
  assert.ok(
    routePaths.includes('POST /:email/games/:gameId/round'),
    `Missing POST /:email/games/:gameId/round route. Found: ${routePaths.join(', ')}`
  );

  // Offline/unconsented fallback returns clean structured envelope
  const roundFallback = await generateFreshGameRound({
    gameId: 'pattern_match',
    count: 5,
    consentToAiProcessing: false,
  });
  assert.equal(roundFallback.isAiGenerated, false);
  assert.equal(roundFallback.engine, 'local-shuffled-pool');

  const snakeRound = await generateFreshGameRound({
    gameId: 'code_snake',
    consentToAiProcessing: false,
  });
  assert.equal(snakeRound.isAiGenerated, false);
  assert.equal(snakeRound.engine, 'local-arcade');
});

await check('Fisher-Yates shuffle & pickNonRepeatingItems avoid repeating recent rounds', () => {
  const pool = Array.from({ length: 12 }, (_, i) => ({ id: `id-${i}`, val: i }));
  const shuffled = shuffleArray(pool);
  assert.equal(shuffled.length, pool.length);
  assert.deepEqual(
    shuffled.map((x) => x.id).sort(),
    pool.map((x) => x.id).sort(),
    'Shuffle must preserve every item'
  );

  const r1 = pickNonRepeatingItems(pool, 6, []);
  const r2 = pickNonRepeatingItems(pool, 6, r1.nextRecentIds);
  const overlap = r2.items.filter((x) => r1.items.some((y) => y.id === x.id));
  assert.equal(overlap.length, 0, 'Consecutive rounds must not repeat when pool >= 2x round size');
});

await check('All 5 game components export cleanly with non-repeat logic and Code Snake controls', () => {
  const gamesDir = path.join(ROOT, 'frontend/src/components/games');
  const metaSrc = fs.readFileSync(path.join(gamesDir, 'gameMeta.js'), 'utf8');
  assert.ok(metaSrc.includes('code_snake'), 'gameMeta missing code_snake');
  assert.ok(metaSrc.includes('CodeSnakeGame'), 'gameMeta missing CodeSnakeGame');

  for (const file of [
    'PatternMatchGame.jsx',
    'ComplexitySprintGame.jsx',
    'BugHuntGame.jsx',
    'TechMemoryGame.jsx',
  ]) {
    const src = fs.readFileSync(path.join(gamesDir, file), 'utf8');
    assert.ok(src.includes('pickNonRepeatingItems'), `${file} must use non-repeating picker`);
    assert.ok(src.includes('Fresh AI Round'), `${file} must expose Fresh AI Round action`);
  }

  const snakeSrc = fs.readFileSync(path.join(gamesDir, 'CodeSnakeGame.jsx'), 'utf8');
  assert.ok(snakeSrc.includes('export const CodeSnakeGame'), 'CodeSnakeGame export missing');
  assert.ok(snakeSrc.includes('ArrowUp') && snakeSrc.includes('Move Up'), 'CodeSnakeGame missing keyboard/D-pad controls');
});

await check('InterviewPage includes multi-select tech stacks, custom stack input, and seniority selector', () => {
  const pageSrc = fs.readFileSync(
    path.join(ROOT, 'frontend/src/pages/InterviewPage.jsx'),
    'utf8'
  );
  for (const token of [
    'PRESET_TECH_STACKS',
    'Playwright / QA',
    'AI Agents / LLMs',
    'SENIORITY_OPTIONS',
    'Add custom stack',
    'Enable Cloud AI Grading & Fresh Questions',
    'dark:',
  ]) {
    assert.ok(pageSrc.includes(token), `InterviewPage missing "${token}"`);
  }
});

await check('Phase 1: Topic/subtopic tags, distinct subtopics, weakSubtopics boost & stack rubrics work cleanly', async () => {
  const qSchema = InterviewSession.schema.path('questions').schema;
  assert.ok(qSchema.path('topic'), 'InterviewQuestionSchema missing topic');
  assert.ok(qSchema.path('subtopic'), 'InterviewQuestionSchema missing subtopic');

  const reactSub = inferTopicAndSubtopic({
    stackId: 'react_frontend',
    questionText: 'Why does useEffect cause an infinite loop with missing dependency array cleanup?',
  });
  assert.equal(reactSub.topic, 'react');
  assert.equal(reactSub.subtopic, 'react:hooks:useEffect');

  const sqlSub = inferTopicAndSubtopic({
    stackId: 'sql_db',
    questionText: 'How does a B-Tree composite index speed up range queries in PostgreSQL EXPLAIN?',
  });
  assert.equal(sqlSub.topic, 'sql');
  assert.equal(sqlSub.subtopic, 'sql:indexing');

  const feCrit = getStackEvaluationCriteria({ targetRole: 'Frontend Developer', techStacks: ['React'] });
  const beCrit = getStackEvaluationCriteria({ targetRole: 'Backend Engineer', techStacks: ['Node.js'] });
  assert.ok(feCrit.includes('re-render'), 'Frontend criteria must mention re-renders');
  assert.ok(beCrit.includes('idempotency'), 'Backend criteria must mention idempotency');

  const picks = await pickShuffledStackQuestions({
    targetRole: 'React Frontend Developer',
    techStacks: ['React'],
    seniority: 'mid',
    questionCount: 8,
    weakSubtopics: ['react:hooks:useEffect'],
  });
  assert.equal(picks.length, 8);
  assert.ok(picks.every((p) => p.topic && p.subtopic), 'Every picked question must have topic & subtopic');
  const uniqueSubtopics = new Set(picks.map((p) => p.subtopic));
  assert.ok(uniqueSubtopics.size >= 4, `Expected diverse subtopics (>=4), got ${uniqueSubtopics.size}`);
});

await check('Phase 2: Multi-turn follow-up probes (1-3), hint & rephrase helpers work cleanly', async () => {
  const qSchema = InterviewSession.schema.path('questions').schema;
  assert.ok(qSchema.path('followUpHistory'), 'InterviewQuestionSchema missing followUpHistory');
  assert.ok(qSchema.path('hintsUsed'), 'InterviewQuestionSchema missing hintsUsed');

  const sampleQ = {
    questionText: 'How does React useEffect cleanup prevent memory leaks?',
    targetSkill: 'React',
    expectedKeyConcepts: ['cleanup', 'unmount', 'subscription', 'abortController'],
  };

  const turn1 = await evaluateFollowUpAnswer({
    question: sampleQ,
    followUpQuestion: { questionText: 'What happens if cleanup is omitted?', focusArea: 'cleanup' },
    answerText: 'It can leak listeners.',
    turnNumber: 1,
    consentToAiProcessing: false,
  });
  assert.ok(turn1.nextFollowUp && turn1.nextFollowUp.questionText, 'Turn 1 brief answer should trigger Turn 2 probe');

  const turn3 = await evaluateFollowUpAnswer({
    question: sampleQ,
    followUpQuestion: { questionText: 'What metric verifies it?', focusArea: 'metrics' },
    answerText: 'Monitor heap snapshots.',
    turnNumber: 3,
    consentToAiProcessing: false,
  });
  assert.equal(turn3.nextFollowUp, null, 'Turn 3 must terminate follow-up chain cleanly');

  const hint = await generateQuestionHint({ question: sampleQ, hintsUsed: 0, consentToAiProcessing: false });
  assert.ok(hint.length >= 10, 'Hint should be non-empty');

  const rephrased = await rephraseInterviewQuestion({ question: sampleQ, targetRole: 'Frontend Developer', consentToAiProcessing: false });
  assert.ok(rephrased.length >= 15, 'Rephrased question should be non-empty');
});

await check('Phase 3: Groq Whisper STT fallback, executeCodeSchema & interview routes work cleanly', async () => {
  const prevGroq = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  const sttRes = await transcribeAudioWithGroq({ buffer: Buffer.from('abc'), mimeType: 'audio/webm' });
  if (prevGroq !== undefined) process.env.GROQ_API_KEY = prevGroq;
  assert.equal(sttRes.fallbackToBrowser, true, 'Missing GROQ_API_KEY must trigger browser fallback cleanly');

  const validCode = executeCodeSchema.safeParse({ language: 'python', code: 'print(42)' });
  assert.equal(validCode.success, true);
  const badCode = executeCodeSchema.safeParse({ language: 'ruby', code: 'puts 1' });
  assert.equal(badCode.success, false);

  const routePaths = interviewRoutes.stack.filter((l) => l.route).map((l) => l.route.path);
  assert.ok(routePaths.includes('/:email/transcribe'), 'Missing /:email/transcribe route');
  assert.ok(routePaths.includes('/:email/execute-code'), 'Missing /:email/execute-code route');
  assert.ok(routePaths.includes('/:email/sessions/:sessionId/hint'), 'Missing hint route');
  assert.ok(routePaths.includes('/:email/sessions/:sessionId/rephrase'), 'Missing rephrase route');
});

await check('Phase 4: 5-Dimension Hire Rubric, Delivery Metrics, STAR check & HireReportSection UI work cleanly', async () => {
  assert.ok(InterviewSession.schema.path('hireVerdict'), 'InterviewSessionSchema missing hireVerdict');
  assert.ok(InterviewSession.schema.path('summaryFeedback.rubric5DAverages.technicalDepth'), 'Missing rubric5DAverages');
  assert.ok(InterviewSession.schema.path('summaryFeedback.deliverySummary.totalFillers'), 'Missing deliverySummary');
  assert.ok(InterviewSession.schema.path('summaryFeedback.weakSubtopics'), 'Missing weakSubtopics');

  const dm = computeDeliveryMetrics(
    'In my last sprint, um, the API latency spiked, so my task was to fix it. I implemented Redis caching and reduced p95 latency by 45%.',
    'behavioral'
  );
  assert.ok(dm.wordCount >= 20);
  assert.equal(dm.fillerCount, 1);
  assert.equal(dm.starCheck.isBehavioral, true);
  assert.equal(dm.starCheck.passed, true);

  const evalRes = await evaluateInterviewAnswer({
    question: {
      questionText: 'Explain React reconciliation and keys.',
      questionType: 'technical',
      targetSkill: 'React',
      expectedKeyConcepts: ['virtual dom', 'key', 're-render', 'diffing'],
    },
    answerText: 'React uses Virtual DOM diffing and stable keys to minimize re-renders across list updates.',
    consentToAiProcessing: false,
  });
  assert.ok(evalRes.evaluation?.rubric5D && typeof evalRes.evaluation.rubric5D.technicalDepth === 'number', 'Missing rubric5D');
  assert.ok(evalRes.evaluation?.deliveryMetrics && typeof evalRes.evaluation.deliveryMetrics.wordCount === 'number', 'Missing deliveryMetrics');

  const reportSrc = fs.readFileSync(
    path.join(ROOT, 'frontend/src/components/interviews/HireReportSection.jsx'),
    'utf8'
  );
  assert.ok(reportSrc.includes('5-Dimension Hire Rubric'), 'HireReportSection missing 5D rubric');
  assert.ok(reportSrc.includes('Retry Weak Topics'), 'HireReportSection missing Retry Weak Topics');
  assert.ok(reportSrc.includes('Senior-Level Ideal Answer'), 'HireReportSection missing ideal answer comparison');
});

await check('Redis scaling layer: Hybrid rate-limit store & two-tier AI cache work cleanly with in-memory fallback', async () => {
  const status = getRedisStatus();
  assert.ok(status && typeof status.mode === 'string', 'getRedisStatus must return mode');

  const store = createHybridRateLimitStore(60_000, 'test_rl:');
  const r1 = await store.increment('127.0.0.1');
  const r2 = await store.increment('127.0.0.1');
  assert.equal(r1.totalHits, 1);
  assert.equal(r2.totalHits, 2);
  await store.decrement('127.0.0.1');
  await store.resetKey('127.0.0.1');
  const r3 = await store.increment('127.0.0.1');
  assert.equal(r3.totalHits, 1);

  await aiCache.setAsync('test_ns', { q: 'redis check' }, { ok: true }, 5000);
  const cached = await aiCache.getAsync('test_ns', { q: 'redis check' });
  assert.deepEqual(cached, { ok: true });
});

console.log('\n========================================================');
console.log(`  PHASE 5 RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('========================================================\n');

if (failed > 0) process.exit(1);
