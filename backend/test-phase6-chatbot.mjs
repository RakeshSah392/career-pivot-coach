/**
 * Phase 6 Verification Suite:
 * - Site Knowledge Base covers all 13 workspace routes
 * - RAG retrieval surfaces exact relevant docs (/ats for PDF export, /dsa for LeetCode)
 * - chatService returns schema-valid reply, suggestedActions, and user-specific nextRecommendedStep
 * - POST /api/chat/:email/ask rejects unauthenticated requests with HTTP 401
 * - SiteAssistantWidget wired into AppShell with starter chips and privacy toggle
 *
 * Run: node backend/test-phase6-chatbot.mjs
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  WORKSPACE_ROUTES,
  SITE_KNOWLEDGE_DOCS,
} from './src/services/ai/siteKnowledge.js';
import { retrieveRelevantContext } from './src/services/ai/ragEngine.js';
import {
  answerSiteQuestion,
  streamSiteQuestion,
  chatResponseSchema,
} from './src/services/ai/chatService.js';
import { streamText } from './src/services/ai/provider.js';
import { askChatSchema } from './src/controllers/chatController.js';
import chatRoutes from './src/routes/chat.routes.js';
import app from './src/app.js';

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
console.log('  PHASE 6 VERIFICATION: SITE-AWARE RAG AI ASSISTANT     ');
console.log('========================================================\n');

await check('siteKnowledge covers all 14 workspace routes plus FAQs and offline sync', () => {
  assert.equal(WORKSPACE_ROUTES.length, 14, `Expected 14 routes, got ${WORKSPACE_ROUTES.length}`);
  const coveredSources = new Set(SITE_KNOWLEDGE_DOCS.map((d) => d.source));
  for (const route of WORKSPACE_ROUTES) {
    assert.ok(coveredSources.has(route), `Missing knowledge doc for route ${route}`);
  }
  const allText = SITE_KNOWLEDGE_DOCS.map((d) => d.text).join('\n');
  assert.ok(allText.includes('IndexedDB'), 'Missing IndexedDB offline sync documentation');
  assert.ok(allText.includes('Code Snake'), 'Missing Code Snake game documentation');
  assert.ok(allText.includes('[X%]'), 'Missing FAQ explaining why [X%] stays out of PDFs');
  assert.ok(allText.includes('EMAIL_NOT_VERIFIED'), 'Missing email verification FAQ');
});

await check('RAG retrieval surfaces /ats for ATS PDF export and /dsa for LeetCode practice', async () => {
  const atsRag = await retrieveRelevantContext({
    query: 'Why are [X%] placeholders not in my exported ATS PDF resume?',
    documents: SITE_KNOWLEDGE_DOCS,
    chunkSize: 900,
    topK: 3,
    useEmbeddings: false,
  });
  assert.ok(atsRag.results.length > 0);
  assert.equal(
    atsRag.results[0].source,
    '/ats',
    `Expected top RAG match /ats, got ${atsRag.results[0].source}`
  );

  const dsaRag = await retrieveRelevantContext({
    query: 'Where do I practice DSA questions with LeetCode and YouTube links?',
    documents: SITE_KNOWLEDGE_DOCS,
    chunkSize: 900,
    topK: 3,
    useEmbeddings: false,
  });
  assert.ok(dsaRag.results.length > 0);
  assert.equal(
    dsaRag.results[0].source,
    '/dsa',
    `Expected top RAG match /dsa, got ${dsaRag.results[0].source}`
  );
});

await check('chatService deterministic mode returns schema-valid reply with user-specific next step', async () => {
  const syntheticSnapshot = {
    hasProfile: true,
    targetRole: 'Senior Backend Engineer',
    hasResume: true,
    readinessScore: 58,
    topMissingSkills: ['Kubernetes', 'Kafka'],
    roadmapMilestonesDone: 2,
    roadmapMilestonesTotal: 5,
    latestInterviewScore: 74,
    latestInterviewStatus: 'completed',
    latestAtsBefore: 44,
    latestAtsAfter: 79,
    jobApplicationsCount: 3,
    dsaSolvedCount: 18,
    nextAction: {
      label: 'Review Proof Analytics',
      path: '/analytics',
      reason: 'Check your Before/After readiness and ATS score lift.',
    },
  };

  const nextRes = await answerSiteQuestion({
    email: 'test@example.com',
    message: 'What should I do next?',
    consentToAiProcessing: false,
    snapshotOverride: syntheticSnapshot,
    useEmbeddings: false,
  });

  const validated = chatResponseSchema.parse(nextRes);
  assert.equal(nextRes.isAiGenerated, false);
  assert.ok(validated.reply.includes('Senior Backend Engineer'), 'Reply should cite user target role');
  assert.ok(validated.reply.includes('58%'), 'Reply should cite user readiness score');
  assert.ok(validated.reply.includes('44 → 79'), 'Reply should cite ATS score lift');
  assert.ok(validated.suggestedActions.some((a) => a.path === '/analytics'));

  const atsRes = await answerSiteQuestion({
    email: 'test@example.com',
    message: 'How does the 2-step ATS optimizer work?',
    consentToAiProcessing: false,
    snapshotOverride: syntheticSnapshot,
    useEmbeddings: false,
  });
  const atsValidated = chatResponseSchema.parse(atsRes);
  assert.ok(atsValidated.suggestedActions.some((a) => a.path === '/ats'));
});

await check('askChatSchema enforces message bounds and history limit (max 8 turns)', () => {
  const ok = askChatSchema.safeParse({
    message: 'How do mock interviews work?',
    history: [{ role: 'user', content: 'Hi' }],
    consentToAiProcessing: true,
  });
  assert.equal(ok.success, true);

  const tooLongHistory = askChatSchema.safeParse({
    message: 'Hello',
    history: Array.from({ length: 9 }, () => ({ role: 'user', content: 'Hi' })),
  });
  assert.equal(tooLongHistory.success, false, 'History > 8 turns must fail');
});

await check('POST /api/chat/:email/ask and /stream are mounted and reject unauthenticated calls with HTTP 401', async () => {
  const routeEntries = chatRoutes.stack
    .filter((l) => l.route)
    .map((l) => ({
      path: l.route.path,
      methods: Object.keys(l.route.methods),
      stackLen: l.route.stack.length,
    }));
  assert.equal(routeEntries.length, 2);
  const paths = routeEntries.map((r) => r.path).sort();
  assert.deepEqual(paths, ['/:email/ask', '/:email/stream']);
  for (const entry of routeEntries) {
    assert.ok(entry.methods.includes('post'), `Route ${entry.path} must accept POST`);
    // Expect authenticate + requireVerifiedEmail + requireOwnership + handler = 4 handlers
    assert.equal(entry.stackLen, 4, `Missing auth/ownership middleware on ${entry.path}`);
  }

  // Verify the Express app rejects unauthenticated POST /api/chat/:email/ask with HTTP 401
  const mockReq = {
    method: 'POST',
    url: '/api/chat/user@example.com/ask',
    originalUrl: '/api/chat/user@example.com/ask',
    path: '/api/chat/user@example.com/ask',
    headers: {},
    body: { message: 'What should I do next?' },
    params: { email: 'user@example.com' },
    query: {},
    get: () => undefined,
  };
  const routerStack = app.router?.stack || app._router?.stack || [];
  const chatRouterLayer = routerStack.find((l) => l.handle === chatRoutes);
  assert.ok(chatRouterLayer, 'Express app missing chatRoutes mount');

  const appSrc = fs.readFileSync(path.join(ROOT, 'backend/src/app.js'), 'utf8');
  assert.ok(
    appSrc.includes('app.use("/api/chat", chatRoutes)'),
    'app.js must mount chatRoutes at /api/chat'
  );

  const routeLayer = chatRoutes.stack.find((l) => l.route?.path === '/:email/ask');
  const authMiddleware = routeLayer.route.stack[0].handle;

  let statusCode = 200;
  let jsonBody = null;
  const mockRes = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      jsonBody = payload;
      return this;
    },
  };
  await authMiddleware(mockReq, mockRes, () => {});
  assert.equal(statusCode, 401, `Expected HTTP 401 on unauthenticated request, got ${statusCode}`);
  assert.equal(jsonBody?.success, false);
});

await check('SiteAssistantWidget is rendered in AppShell with starter chips and privacy toggle', () => {
  const shellSrc = fs.readFileSync(
    path.join(ROOT, 'frontend/src/layout/AppShell.jsx'),
    'utf8'
  );
  const widgetSrc = fs.readFileSync(
    path.join(ROOT, 'frontend/src/components/chat/SiteAssistantWidget.jsx'),
    'utf8'
  );

  assert.ok(shellSrc.includes('SiteAssistantWidget'), 'AppShell must render SiteAssistantWidget');
  for (const token of [
    'What should I do next?',
    'How does the 2-step ATS optimizer work?',
    'Where do I practice DSA + LeetCode?',
    'Why is my readiness score low?',
    'useNavigate',
    'dark:',
  ]) {
    assert.ok(widgetSrc.includes(token), `SiteAssistantWidget missing "${token}"`);
  }
});

await check('streamText & streamSiteQuestion emit meta, token chunks, and done matching reply', async () => {
  assert.equal(typeof streamText, 'function', 'provider.js must export streamText');

  const syntheticSnapshot = {
    hasProfile: true,
    targetRole: 'Full Stack Developer',
    hasResume: true,
    readinessScore: 64,
    topMissingSkills: ['Docker', 'Redis'],
    roadmapMilestonesDone: 1,
    roadmapMilestonesTotal: 5,
    latestInterviewScore: null,
    latestInterviewStatus: null,
    latestAtsBefore: 52,
    latestAtsAfter: null,
    jobApplicationsCount: 0,
    dsaSolvedCount: 2,
    nextAction: {
      label: 'Run Skill Gap Analysis',
      path: '/analysis',
      reason: 'Compare your resume against a target job description.',
    },
  };

  const events = [];
  const result = await streamSiteQuestion({
    email: 'stream-test@example.com',
    message: 'How does the 2-step ATS optimizer work?',
    consentToAiProcessing: false,
    snapshotOverride: syntheticSnapshot,
    useEmbeddings: false,
    onEvent: (eventName, payload) => events.push({ eventName, payload }),
  });

  assert.ok(events.length >= 3, 'Expected meta, token(s), and done events');
  assert.equal(events[0].eventName, 'meta');
  const tokenEvents = events.filter((e) => e.eventName === 'token');
  assert.ok(tokenEvents.length >= 1, 'Expected at least 1 token event');
  const doneEvent = events[events.length - 1];
  assert.equal(doneEvent.eventName, 'done');

  const reconstructed = tokenEvents.map((e) => e.payload.text).join('');
  assert.equal(reconstructed, doneEvent.payload.reply);
  assert.equal(result.reply, doneEvent.payload.reply);
  assert.equal(result.mode, 'deterministic-rag');
  assert.ok(Array.isArray(doneEvent.payload.suggestedActions) && doneEvent.payload.suggestedActions.length >= 1);
});

await check('Personal RAG context grounds answers in UID-scoped resume/gap/roadmap chunks with PII redacted', async () => {
  const syntheticSnapshot = {
    hasProfile: true,
    targetRole: 'Senior Backend Engineer',
    hasResume: true,
    readinessScore: 62,
    topMissingSkills: ['Kafka', 'Kubernetes'],
    roadmapMilestonesDone: 1,
    roadmapMilestonesTotal: 4,
    latestInterviewScore: 70,
    latestInterviewStatus: 'completed',
    latestAtsBefore: 55,
    latestAtsAfter: 82,
    jobApplicationsCount: 2,
    dsaSolvedCount: 15,
    nextAction: {
      label: 'Open Learning Roadmap',
      path: '/roadmap',
      reason: 'Complete your Week 2 Kafka milestone.',
    },
  };

  const personalDocs = [
    {
      id: 'personal-resume',
      source: 'personal:resume',
      text: 'Contact: private.user@example.com | +1-555-019-2834. Built Node.js REST APIs and MongoDB aggregations.',
      metadata: { route: '/resume', label: 'View Uploaded Resume' },
    },
    {
      id: 'personal-skill-gap',
      source: 'personal:skill-gap',
      text: 'Skill Gap Analysis: Missing Kafka event streaming and Kubernetes Helm deployments for Senior Backend Engineer.',
      metadata: { route: '/analysis', label: 'Open Skill Gap Analysis' },
    },
    {
      id: 'personal-roadmap',
      source: 'personal:roadmap',
      text: 'Learning Roadmap Week 2 milestone: Build Kafka consumer group retry queue and Kubernetes readiness probe.',
      metadata: { route: '/roadmap', label: 'Open Learning Roadmap' },
    },
  ];

  const res = await answerSiteQuestion({
    email: 'private.user@example.com',
    message: 'What should I study for Kafka and Kubernetes from my roadmap and skill gap?',
    consentToAiProcessing: false,
    snapshotOverride: syntheticSnapshot,
    personalDocsOverride: personalDocs,
    useEmbeddings: false,
  });

  assert.ok(
    res.usedRagChunks.some((src) => src.startsWith('personal:')),
    `Expected personal:* chunk in usedRagChunks, got ${JSON.stringify(res.usedRagChunks)}`
  );
  assert.ok(!res.reply.includes('private.user@example.com'), 'Reply must never leak raw email PII');
  assert.ok(!res.reply.includes('555-019-2834'), 'Reply must never leak raw phone PII');
});

console.log('\n========================================================');
console.log(`  PHASE 6 RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('========================================================\n');

if (failed > 0) process.exit(1);
