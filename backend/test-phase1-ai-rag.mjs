/**
 * test-phase1-ai-rag.mjs
 *
 * Self-contained verification suite for Phase 1 of upgrade_roadmap_v3.md:
 *  - Task-tiered routing (`heavy` vs `fast`)
 *  - Verified Gemini model ordering (Pro-first vs Flash-first)
 *  - Full fallback chain: Gemini -> Groq -> OpenRouter -> OpenAI-compatible -> null
 *  - Zod v4 schema validation & tier-isolated hash caching
 *  - Safe boolean `aiProviders` diagnostics on `/api/health` (zero secret leaks)
 *  - RAG Engine (`chunkText`, `cosineSimilarity`, Gemini `text-embedding-004`, TF-IDF fallback)
 *
 * Uses mocked `global.fetch` so it runs deterministically offline with zero quota usage.
 * Usage: node test-phase1-ai-rag.mjs
 */

import assert from "node:assert/strict";
import { z } from "zod";
import app from "./src/app.js";
import { aiCache } from "./src/services/cache.js";
import {
  resolveTaskTier,
  buildGeminiModelOrder,
  getAiProviderStatus,
  getAiTelemetrySnapshot,
  resetGeminiModelCache,
  generateStructuredJson,
} from "./src/services/ai/provider.js";
import { semanticAiCache } from "./src/services/ai/semanticCache.js";
import { resetAiTelemetry } from "./src/services/ai/telemetry.js";
import {
  chunkText,
  cosineSimilarity,
  computeBm25Scores,
  fuseRankingsRrf,
  rankChunksByQuery,
  retrieveRelevantContext,
} from "./src/services/ai/ragEngine.js";

const ENV_KEYS = [
  "GEMINI_API_KEY",
  "GEMINI_MODEL",
  "GEMINI_PRO_MODEL",
  "GROQ_API_KEY",
  "GROQ_MODEL",
  "GROQ_FAST_MODEL",
  "OPENROUTER_API_KEY",
  "OPENROUTER_MODEL",
  "OPENAI_API_KEY",
  "OPENAI_MODEL",
];

const snapshotEnv = () => {
  const saved = {};
  for (const k of ENV_KEYS) saved[k] = process.env[k];
  return saved;
};

const restoreEnv = (saved) => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
};

const clearAllAiEnv = () => {
  for (const k of ENV_KEYS) delete process.env[k];
};

let passed = 0;
let failed = 0;

const test = async (name, fn) => {
  const savedEnv = snapshotEnv();
  const savedFetch = global.fetch;
  aiCache.clear();
  resetGeminiModelCache();

  try {
    await fn();
    passed++;
    console.log(`  ✅ [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  ❌ [FAIL] ${name} -> ${err.message}`);
  } finally {
    global.fetch = savedFetch;
    restoreEnv(savedEnv);
    aiCache.clear();
    resetGeminiModelCache();
  }
};

console.log("\n========================================================");
console.log("  PHASE 1 VERIFICATION: MULTI-PROVIDER AI & RAG ENGINE  ");
console.log("========================================================\n");

// ─── 1. Tier Routing ──────────────────────────────────────────────────────────
await test("resolveTaskTier routes heavy vs fast tasks and respects explicit override", async () => {
  assert.equal(resolveTaskTier("ats_audit"), "heavy");
  assert.equal(resolveTaskTier("ats_rewrite"), "heavy");
  assert.equal(resolveTaskTier("interview_grade"), "heavy");
  assert.equal(resolveTaskTier("skill_gap_insights"), "heavy");
  assert.equal(resolveTaskTier("chat"), "fast");
  assert.equal(resolveTaskTier("tips"), "fast");
  assert.equal(resolveTaskTier("interview_followup_grade"), "fast");
  assert.equal(resolveTaskTier("chat", "heavy"), "heavy");
  assert.equal(resolveTaskTier("ats_rewrite", "fast"), "fast");
});

await test("buildGeminiModelOrder puts Pro first for heavy and Flash first for fast", async () => {
  clearAllAiEnv();
  const available = [
    "models/gemini-2.5-pro",
    "models/gemini-2.5-flash",
    "models/gemini-3.5-flash-lite",
    "models/gemini-2.0-flash",
  ];
  const heavyOrder = buildGeminiModelOrder("heavy", available);
  const fastOrder = buildGeminiModelOrder("fast", available);

  assert.equal(heavyOrder[0], "gemini-2.5-pro", `heavy should pick pro first: ${heavyOrder}`);
  assert.equal(fastOrder[0], "gemini-2.5-flash", `fast should pick flash first: ${fastOrder}`);
});

// ─── 2. Multi-Provider Fallback Chain ─────────────────────────────────────────
await test("Fallback chain: Gemini fails -> Groq succeeds with valid Zod v4 JSON", async () => {
  clearAllAiEnv();
  process.env.GEMINI_API_KEY = "gemini_fake_test_key_12345";
  process.env.GROQ_API_KEY = "gsk_fake_test_key_12345";
  process.env.OPENROUTER_API_KEY = "sk-or-fake_test_key_12345";
  process.env.OPENAI_API_KEY = "sk-openai_fake_test_key_12345";

  const hitUrls = [];
  global.fetch = async (url, opts) => {
    const u = String(url);
    hitUrls.push(u);
    if (u.includes("generativelanguage.googleapis.com")) {
      return { ok: false, status: 500, text: async () => "gemini down" };
    }
    if (u.includes("api.groq.com")) {
      const body = JSON.parse(opts.body);
      assert.equal(body.model, "llama-3.3-70b-versatile", "heavy task must use Groq 70B");
      return {
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: JSON.stringify({ ok: true, source: "groq" }) } }],
          usage: { prompt_tokens: 12, completion_tokens: 8, total_tokens: 20 },
        }),
      };
    }
    throw new Error(`Should not have reached ${u}`);
  };

  const schema = z.object({ ok: z.boolean(), source: z.string() });
  const res = await generateStructuredJson({
    task: "ats_rewrite",
    userPrompt: "test",
    schema,
    retries: 0,
  });

  assert.equal(res.provider, "groq");
  assert.equal(res.tier, "heavy");
  assert.equal(res.model, "llama-3.3-70b-versatile");
  assert.deepEqual(res.data, { ok: true, source: "groq" });
  assert(hitUrls.some((u) => u.includes("generativelanguage.googleapis.com")));
  assert(hitUrls.some((u) => u.includes("api.groq.com")));
});

await test("Fallback chain: Gemini + Groq fail -> OpenRouter succeeds", async () => {
  clearAllAiEnv();
  process.env.GEMINI_API_KEY = "gemini_fake_test_key_12345";
  process.env.GROQ_API_KEY = "gsk_fake_test_key_12345";
  process.env.OPENROUTER_API_KEY = "sk-or-fake_test_key_12345";
  process.env.OPENAI_API_KEY = "sk-openai_fake_test_key_12345";

  global.fetch = async (url, opts) => {
    const u = String(url);
    if (u.includes("generativelanguage.googleapis.com") || u.includes("api.groq.com")) {
      return { ok: false, status: 429, text: async () => "rate limited" };
    }
    if (u.includes("openrouter.ai")) {
      const body = JSON.parse(opts.body);
      assert(body.model.includes(":free"), `expected :free OpenRouter model, got ${body.model}`);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: '```json\n{"ok":true,"source":"openrouter"}\n```' } }],
          usage: { prompt_tokens: 9, completion_tokens: 6, total_tokens: 15 },
        }),
      };
    }
    throw new Error(`Should not have reached ${u}`);
  };

  const schema = z.object({ ok: z.boolean(), source: z.string() });
  const res = await generateStructuredJson({
    task: "chat",
    userPrompt: "hello",
    schema,
    retries: 0,
  });

  assert.equal(res.provider, "openrouter");
  assert.equal(res.tier, "fast");
  assert.deepEqual(res.data, { ok: true, source: "openrouter" });
});

await test("Fallback chain: Gemini + Groq + OpenRouter fail -> OpenAI-compat -> null when all fail", async () => {
  clearAllAiEnv();
  process.env.GEMINI_API_KEY = "gemini_fake_test_key_12345";
  process.env.GROQ_API_KEY = "gsk_fake_test_key_12345";
  process.env.OPENROUTER_API_KEY = "sk-or-fake_test_key_12345";
  process.env.OPENAI_API_KEY = "sk-openai_fake_test_key_12345";

  global.fetch = async (url) => {
    const u = String(url);
    if (u.includes("api.openai.com")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: JSON.stringify({ ok: true, source: "openai" }) } }],
        }),
      };
    }
    return { ok: false, status: 503, text: async () => "unavailable" };
  };

  const schema = z.object({ ok: z.boolean(), source: z.string() });
  const okRes = await generateStructuredJson({
    task: "tips",
    userPrompt: "tips please",
    schema,
    retries: 0,
  });
  assert.equal(okRes.provider, "openai-compatible");

  // All providers fail -> clean null (deterministic fallback)
  global.fetch = async () => ({ ok: false, status: 503, text: async () => "down" });
  const nullRes = await generateStructuredJson({
    task: "tips",
    userPrompt: "different prompt",
    schema,
    retries: 0,
  });
  assert.equal(nullRes, null);
});

await test("getAiProviderStatus & /api/health expose boolean flags only (zero secrets)", async () => {
  clearAllAiEnv();
  const fakeGem = "AIzaSySUPER_SECRET_GEMINI_999";
  const fakeGroq = "gsk_SUPER_SECRET_GROQ_888";
  process.env.GEMINI_API_KEY = fakeGem;
  process.env.GROQ_API_KEY = fakeGroq;

  const status = getAiProviderStatus();
  assert.equal(status.anyConfigured, true);
  assert.equal(status.gemini, true);
  assert.equal(status.groq, true);
  assert.equal(status.openrouter, false);
  assert.equal(status.openai, false);
  assert.deepEqual(status.fallbackChain, ["gemini", "groq", "deterministic-fallback"]);

  // Invoke Express /api/health handler directly (works reliably offline/sandboxed)
  const stack = app.router?.stack || app._router?.stack || [];
  const healthLayer = stack.find((l) => l.route?.path === "/api/health");
  assert(healthLayer, "/api/health route must be mounted on app.js");
  const handler = healthLayer.route.stack[0].handle;

  let statusCode = 0;
  let bodyJson = null;
  const mockRes = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      bodyJson = payload;
      return this;
    },
  };
  handler({}, mockRes);

  const raw = JSON.stringify(bodyJson);
  assert(statusCode === 200 || statusCode === 503, `unexpected health status ${statusCode}`);
  assert(!raw.includes(fakeGem), "health endpoint leaked GEMINI_API_KEY");
  assert(!raw.includes(fakeGroq), "health endpoint leaked GROQ_API_KEY");
  assert.equal(bodyJson.aiProviders.gemini, true);
  assert.equal(bodyJson.aiProviders.groq, true);
  assert.equal(bodyJson.aiProviders.openrouter, false);
  assert.equal(bodyJson.aiProviders.openai, false);
});

// ─── 3. RAG Engine Tests ──────────────────────────────────────────────────────
await test("chunkText splits long text with overlap and cosineSimilarity handles zero norms", async () => {
  const text = Array.from({ length: 12 }, (_, i) => `Paragraph ${i + 1}: Kubernetes pod orchestration and rolling updates.`).join("\n\n");
  const chunks = chunkText(text, { chunkSize: 180, overlap: 40 });
  assert(chunks.length >= 3, `expected >=3 chunks, got ${chunks.length}`);
  assert(chunks[0].includes("Paragraph 1"));
  assert(chunks[chunks.length - 1].includes("Paragraph 12"));

  assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([0, 0], [1, 2]), 0);
});

await test("rankChunksByQuery uses Gemini text-embedding-004 when configured and caches embeddings", async () => {
  clearAllAiEnv();
  process.env.GEMINI_API_KEY = "gemini_embed_test_key_12345";

  let embedCalls = 0;
  global.fetch = async (url, opts) => {
    const u = String(url);
    assert(u.includes("text-embedding-004:batchEmbedContents"), `unexpected url: ${u}`);
    embedCalls++;
    const { requests } = JSON.parse(opts.body);
    const embeddings = requests.map((r) => {
      const t = r.content.parts[0].text.toLowerCase();
      // Simple 3D synthetic vectors: [kubernetes, react, baking]
      if (t.includes("kubernetes")) return { values: [0.98, 0.05, 0.01] };
      if (t.includes("react")) return { values: [0.05, 0.98, 0.02] };
      return { values: [0.01, 0.02, 0.99] };
    });
    return { ok: true, status: 200, json: async () => ({ embeddings }) };
  };

  const chunks = [
    { id: "c1", text: "Sourdough baking recipes and oven steam tips.", source: "noise" },
    { id: "c2", text: "React hooks, state management, and Vite builds.", source: "resume" },
    { id: "c3", text: "Deployed Kubernetes clusters with readiness probes.", source: "resume" },
  ];

  const r1 = await rankChunksByQuery({ query: "Kubernetes container scaling", chunks, topK: 2 });
  assert.equal(r1.mode, "gemini-embeddings");
  assert.equal(r1.results[0].id, "c3");
  assert.equal(r1.results.length, 2);
  assert.equal(embedCalls, 1);

  // Repeat call must hit SHA-256 embedding cache
  const r2 = await rankChunksByQuery({ query: "Kubernetes container scaling", chunks, topK: 2 });
  assert.equal(r2.mode, "gemini-embeddings");
  assert.equal(embedCalls, 1, "second identical embedding call must hit cache");
});

await test("retrieveRelevantContext falls back to deterministic TF-IDF when offline or API fails", async () => {
  clearAllAiEnv();
  const docs = [
    { id: "resume", source: "resume", text: "Automated end-to-end Playwright test suites in GitHub Actions CI/CD, cutting regression time from 3 days to 15 minutes." },
    { id: "site", source: "site-docs", text: "The ATS Resume Optimizer scores resumes on exact keywords, semantic coverage, quantification, and formatting parseability." },
    { id: "jd", source: "jd", text: "Seeking a Kubernetes SRE with Terraform infrastructure as code and Prometheus alerting experience." },
  ];

  const offlineRes = await retrieveRelevantContext({
    query: "Playwright CI/CD test automation",
    documents: docs,
    topK: 2,
  });
  assert.equal(offlineRes.mode, "tfidf-fallback");
  assert.equal(offlineRes.results[0].source, "resume");
  assert(offlineRes.results[0].score > offlineRes.results[1].score);

  // Also confirm automatic fallback when Gemini embeddings return HTTP 500
  process.env.GEMINI_API_KEY = "gemini_fake_key_12345";
  global.fetch = async () => ({ ok: false, status: 500, text: async () => "embed error" });
  const apiFailRes = await retrieveRelevantContext({
    query: "ATS Resume Optimizer keywords",
    documents: docs,
    topK: 1,
  });
  assert.equal(apiFailRes.mode, "tfidf-fallback");
  assert.equal(apiFailRes.retrievalStrategy, "hybrid-tfidf-bm25");
  assert.equal(apiFailRes.results[0].source, "site-docs");
});

await test("Hybrid Search (BM25 + RRF) surfaces exact technical acronyms without missing semantic matches", async () => {
  clearAllAiEnv();
  const docs = [
    { id: "d1", source: "k8s", text: "Kubernetes pods hit OOMKilled (Exit Code 137) when container memory limits are exceeded." },
    { id: "d2", source: "pg", text: "PostgreSQL MVCC uses tuple visibility snapshots so readers never block writers." },
    { id: "d3", source: "mongo", text: "MongoDB ESR compound index rule: Equality, Sort, then Range fields." },
  ];

  const bm25 = computeBm25Scores("OOMKilled Exit Code 137", docs.map((d) => d.text));
  assert(bm25[0] > bm25[1] && bm25[0] > bm25[2], "BM25 must rank exact OOMKilled match highest");

  const rrf = fuseRankingsRrf({
    chunks: docs,
    primaryScores: [0.4, 0.9, 0.1],
    bm25Scores: bm25,
  });
  assert.equal(rrf.length, 3);
  assert(typeof rrf[0].score === "number" && typeof rrf[0].bm25Score === "number");

  const hybridRes = await retrieveRelevantContext({
    query: "Why do Kubernetes pods get OOMKilled?",
    documents: docs,
    topK: 2,
    useEmbeddings: false,
  });
  assert.equal(hybridRes.retrievalStrategy, "hybrid-tfidf-bm25");
  assert.equal(hybridRes.results[0].source, "k8s");
  assert(hybridRes.results[0].bm25Score > 0);
});

await test("Semantic cache hits on reworded prompts & AI telemetry tracks hits, fallbacks, and /api/health", async () => {
  clearAllAiEnv();
  aiCache.clear();
  semanticAiCache.clear();
  resetAiTelemetry();

  process.env.GROQ_API_KEY = "gsk_semantic_cache_test_key";
  let upstreamCalls = 0;
  global.fetch = async () => {
    upstreamCalls++;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: JSON.stringify({ answer: "2-step ATS optimization" }) } }],
        usage: { prompt_tokens: 18, completion_tokens: 7, total_tokens: 25 },
      }),
    };
  };

  const schema = z.object({ answer: z.string() });
  const first = await generateStructuredJson({
    task: "chat",
    systemInstruction: "You are a concise assistant.",
    userPrompt: "How does the 2-step ATS resume optimizer work?",
    schema,
    retries: 0,
  });
  assert.equal(first.cached, false);
  assert.equal(upstreamCalls, 1);

  // Reworded / lightly paraphrased prompt must hit semantic cache without calling upstream!
  const second = await generateStructuredJson({
    task: "chat",
    systemInstruction: "You are a concise assistant.",
    userPrompt: "How does 2-step ATS resume optimizer work",
    schema,
    retries: 0,
  });
  assert.equal(second.cached, true);
  assert.equal(second.cacheType, "semantic");
  assert.equal(upstreamCalls, 1, "Semantic cache hit must avoid duplicate upstream API call");

  // Unrelated prompt must miss semantic cache and hit upstream
  const third = await generateStructuredJson({
    task: "chat",
    systemInstruction: "You are a concise assistant.",
    userPrompt: "Explain Kubernetes horizontal pod autoscaler metrics",
    schema,
    retries: 0,
  });
  assert.equal(third.cached, false);
  assert.equal(upstreamCalls, 2);

  const telemetry = getAiTelemetrySnapshot();
  assert.equal(telemetry.totalRequests, 3);
  assert.equal(telemetry.liveProviderCalls, 2);
  assert.equal(telemetry.cacheHits.semantic, 1);
  assert.equal(telemetry.totalTokens.total, 50);
  assert.equal(telemetry.providerSuccessCounts.groq, 2);

  // Verify /api/health exposes aiTelemetry safely
  const stack = app.router?.stack || app._router?.stack || [];
  const healthLayer = stack.find((l) => l.route && l.route.path === "/api/health");
  const handler = healthLayer.route.stack[0].handle;
  let healthBody = null;
  handler({}, { status() { return this; }, json(b) { healthBody = b; } });
  assert.equal(healthBody.aiTelemetry.totalRequests, 3);
  assert.equal(healthBody.aiTelemetry.cacheHits.semantic, 1);
});

console.log("\n========================================================");
console.log(`  PHASE 1 RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log("========================================================\n");

if (failed > 0) process.exit(1);
