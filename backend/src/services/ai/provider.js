/**
 * provider.js
 *
 * Unified multi-provider Cloud AI router for Career Pivot Coach v3.
 *
 * Features:
 * - Task-tiered routing (`heavy` vs `fast` tasks)
 *   - `heavy`: prefers stronger reasoning models (e.g., Gemini Pro before Flash)
 *   - `fast`:  prefers low-latency free-tier Flash models
 * - Automatic free-tier cloud fallback chain:
 *     1. Google Gemini REST API (verified via /v1beta/models)
 *     2. Groq Cloud API (`GROQ_API_KEY`, default `llama-3.3-70b-versatile`)
 *     3. OpenRouter API (`OPENROUTER_API_KEY`, default `:free` model)
 *     4. OpenAI-compatible API (`OPENAI_API_KEY`)
 *     5. Returns `null` cleanly for deterministic offline fallback
 * - Structured JSON output validated with Zod v4 schemas
 * - Automatic retries with exponential backoff + AbortSignal timeouts
 * - Hash-based response caching (`aiCache`) so identical calls never waste quota
 * - Zero credential leaks: never logs raw API keys, resume text, or PII
 */

import crypto from "node:crypto";
import { aiCache } from "../cache.js";
import { semanticAiCache, SemanticCache } from "./semanticCache.js";
import {
  recordAiCall,
  recordStreamCall,
  recordAiFailure,
  recordSchemaFailure,
  isWithinAiRateBudget,
  getAiTelemetrySnapshot,
} from "./telemetry.js";
import {
  isGeminiConfigured,
  maskKey,
  redactPersonalInformation,
} from "./geminiAdapter.js";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const GROQ_API_BASE = "https://api.groq.com/openai/v1";
const OPENROUTER_API_BASE = "https://openrouter.ai/api/v1";
const DEFAULT_OPENAI_API_BASE = "https://api.openai.com/v1";

const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_RETRIES = 2;
const MODEL_LIST_TTL_MS = 5 * 60 * 1000; // 5 minutes

// Default task names explicitly classified by routing tier.
const FAST_TASKS = new Set([
  "chat",
  "tips",
  "interview_followup_grade",
  "game_round",
  "site_assistant",
]);

const HEAVY_TASKS = new Set([
  "ats_audit",
  "ats_rewrite",
  "interview_grade",
  "interview_questions",
  "skill_gap_insights",
  "outreach_generator",
  "dsa_code_review",
]);

// SHA-256 key-hashed cache of Gemini /v1beta/models supporting generateContent.
let geminiModelListCache = {
  keyHash: null,
  models: [],
  lastChecked: 0,
};

export { maskKey, redactPersonalInformation, isGeminiConfigured };

// ─── Provider Configuration Checks (boolean only — never leak secrets) ───────

const hasValidKey = (val) => typeof val === "string" && val.trim().length > 10;

export const isGroqConfigured = () => hasValidKey(process.env.GROQ_API_KEY);
export const isOpenRouterConfigured = () => hasValidKey(process.env.OPENROUTER_API_KEY);
export const isOpenAIConfigured = () => hasValidKey(process.env.OPENAI_API_KEY);

export const isAnyAiProviderConfigured = () =>
  isGeminiConfigured() ||
  isGroqConfigured() ||
  isOpenRouterConfigured() ||
  isOpenAIConfigured();

/**
 * Returns safe boolean provider status for health diagnostics (zero secrets).
 */
export const getAiProviderStatus = () => {
  const gemini = isGeminiConfigured();
  const groq = isGroqConfigured();
  const openrouter = isOpenRouterConfigured();
  const openai = isOpenAIConfigured();

  const activeChain = [];
  if (gemini) activeChain.push("gemini");
  if (groq) activeChain.push("groq");
  if (openrouter) activeChain.push("openrouter");
  if (openai) activeChain.push("openai-compatible");
  activeChain.push("deterministic-fallback");

  return {
    anyConfigured: gemini || groq || openrouter || openai,
    gemini,
    groq,
    openrouter,
    openai,
    fallbackChain: activeChain,
  };
};

// ─── Task Tier & Model Routing Helpers ────────────────────────────────────────

/**
 * Resolves a task's routing tier (`"heavy"` | `"fast"`).
 * Explicit `tier` always wins; otherwise infers from known heavy task names.
 */
export const resolveTaskTier = (task = "", explicitTier = null) => {
  if (explicitTier === "heavy" || explicitTier === "fast") {
    return explicitTier;
  }
  const normalized = String(task || "").toLowerCase().trim();
  if (FAST_TASKS.has(normalized)) return "fast";
  if (HEAVY_TASKS.has(normalized)) return "heavy";
  if (/(audit|rewrite|grade|skill_gap|outreach|code_review|deep)/.test(normalized)) {
    return "heavy";
  }
  return "fast";
};

/**
 * Orders preferred Gemini models for a given tier, intersected with the models
 * actually verified as available under `/v1beta/models`.
 */
export const buildGeminiModelOrder = (tier = "fast", availableModels = []) => {
  const configuredPro = (process.env.GEMINI_PRO_MODEL || "").replace(/^models\//, "").trim();
  const configuredFlash = (process.env.GEMINI_MODEL || "").replace(/^models\//, "").trim();

  const preferred =
    tier === "heavy"
      ? [
          configuredPro,
          "gemini-2.5-pro",
          "gemini-2.0-pro-exp",
          configuredFlash,
          "gemini-2.5-flash",
          "gemini-3.5-flash-lite",
          "gemini-2.5-flash-lite",
          "gemini-2.0-flash",
          "gemini-1.5-flash",
        ]
      : [
          configuredFlash,
          "gemini-2.5-flash",
          "gemini-3.5-flash-lite",
          "gemini-2.5-flash-lite",
          "gemini-2.0-flash",
          "gemini-1.5-flash",
          configuredPro,
          "gemini-2.5-pro",
        ];

  const dedupedPreferred = preferred.filter(
    (m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx
  );

  if (!Array.isArray(availableModels) || availableModels.length === 0) {
    return dedupedPreferred;
  }

  const availableSet = new Set(availableModels.map((m) => m.replace(/^models\//, "")));
  const verifiedMatches = dedupedPreferred.filter((m) => availableSet.has(m));

  if (verifiedMatches.length > 0) {
    return verifiedMatches;
  }

  // Last resort: pick any available flash/pro generateContent model
  return availableModels
    .map((m) => m.replace(/^models\//, ""))
    .filter((m) => (tier === "heavy" ? /(pro|flash)/i : /flash/i).test(m))
    .slice(0, 3);
};

// ─── Shared Utilities ─────────────────────────────────────────────────────────

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const cleanJsonText = (raw = "") => {
  let cleaned = String(raw || "").trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  }
  return cleaned.trim();
};

const shouldRetryStatus = (status) =>
  status === 429 || status === 500 || status === 502 || status === 503 || status === 504;

const hashKey = (key = "") =>
  crypto.createHash("sha256").update(key.trim()).digest("hex");

const logTokenUsage = ({ provider, model, task, tier, usage, cached = false }) => {
  const parts = [
    `[AI Provider] task=${task}`,
    `tier=${tier}`,
    `provider=${provider}`,
    `model=${model}`,
  ];
  if (cached) {
    parts.push("cache=HIT");
  } else if (usage) {
    const promptTokens = usage.promptTokenCount ?? usage.prompt_tokens ?? "?";
    const outputTokens = usage.candidatesTokenCount ?? usage.completion_tokens ?? "?";
    const totalTokens = usage.totalTokenCount ?? usage.total_tokens ?? "?";
    parts.push(`tokens=${promptTokens}/${outputTokens}/${totalTokens}`);
  }
  console.log(parts.join(" "));
};

// ─── Gemini Model Verification Cache ──────────────────────────────────────────

/**
 * Queries `/v1beta/models` (cached 5 min by SHA-256 key hash) to list models
 * supporting `generateContent`.
 */
export const fetchVerifiedGeminiModels = async (
  apiKey = process.env.GEMINI_API_KEY,
  timeoutMs = DEFAULT_TIMEOUT_MS
) => {
  const trimmedKey = (apiKey || "").trim();
  if (!trimmedKey) return [];

  const now = Date.now();
  const keyHash = hashKey(trimmedKey);
  if (
    geminiModelListCache.keyHash === keyHash &&
    geminiModelListCache.models.length > 0 &&
    now - geminiModelListCache.lastChecked < MODEL_LIST_TTL_MS
  ) {
    return geminiModelListCache.models;
  }

  try {
    const url = `${GEMINI_API_BASE}/models?key=${encodeURIComponent(trimmedKey)}`;
    const res = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      const errText = (await res.text().catch(() => "")).slice(0, 150);
      console.warn(
        `[AI Provider] Gemini model listing HTTP ${res.status} (${maskKey(trimmedKey)}): ${errText}`
      );
      return [];
    }

    const data = await res.json();
    const models = (data.models || [])
      .filter(
        (m) =>
          m?.name &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes("generateContent")
      )
      .map((m) => m.name.replace(/^models\//, ""));

    geminiModelListCache = { keyHash, models, lastChecked: now };
    return models;
  } catch (err) {
    console.warn(`[AI Provider] Gemini model listing skipped (${err.message}).`);
    return [];
  }
};

/** Clears the cached Gemini model list (useful in tests or key rotation). */
export const resetGeminiModelCache = () => {
  geminiModelListCache = { keyHash: null, models: [], lastChecked: 0 };
};

// ─── Provider Callers ─────────────────────────────────────────────────────────

/**
 * Provider 1: Google Gemini REST API (Pro/Flash tier-aware routing).
 */
const callGeminiJson = async ({
  systemInstruction,
  userPrompt,
  temperature,
  timeoutMs,
  retries,
  task,
  tier,
}) => {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const availableModels = await fetchVerifiedGeminiModels(apiKey, timeoutMs);
  if (availableModels.length === 0) {
    console.warn(
      `[AI Provider] No verified Gemini models available for key (${maskKey(apiKey)}). Falling back.`
    );
    return null;
  }

  const candidateModels = buildGeminiModelOrder(tier, availableModels);
  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: systemInstruction
              ? `${systemInstruction}\n\n${userPrompt}`
              : userPrompt,
          },
        ],
      },
    ],
    generationConfig: {
      temperature,
      responseMimeType: "application/json",
    },
  };

  for (const model of candidateModels) {
    const endpoint = `${GEMINI_API_BASE}/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(timeoutMs),
        });

        if (!res.ok) {
          const errSnippet = (await res.text().catch(() => "")).slice(0, 150);
          console.warn(
            `[AI Provider] Gemini HTTP ${res.status} (model=${model}, tier=${tier}, attempt=${attempt + 1}): ${errSnippet}`
          );
          if (shouldRetryStatus(res.status) && attempt < retries) {
            await sleep(400 * Math.pow(2, attempt));
            continue;
          }
          break; // Try next Gemini candidate model
        }

        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          console.warn(`[AI Provider] Empty text from Gemini model=${model}.`);
          break;
        }

        logTokenUsage({ provider: "gemini", model, task, tier, usage: data.usageMetadata });
        return {
          text: cleanJsonText(text),
          provider: "gemini",
          model,
          usage: data.usageMetadata || null,
        };
      } catch (err) {
        console.warn(
          `[AI Provider] Gemini error (model=${model}, tier=${tier}, attempt=${attempt + 1}): ${err.message}`
        );
        if (attempt < retries) {
          await sleep(400 * Math.pow(2, attempt));
          continue;
        }
      }
    }
  }

  return null;
};

/**
 * Shared OpenAI-compatible `/chat/completions` caller used by Groq, OpenRouter,
 * and custom OpenAI-compatible endpoints.
 */
const callChatCompletionsJson = async ({
  providerName,
  apiKey,
  baseUrl,
  model,
  extraHeaders = {},
  systemInstruction,
  userPrompt,
  temperature,
  timeoutMs,
  retries,
  task,
  tier,
}) => {
  const trimmedKey = (apiKey || "").trim();
  if (!trimmedKey) return null;

  const endpoint = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const messages = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: userPrompt });

  const payload = {
    model,
    temperature,
    response_format: { type: "json_object" },
    messages,
  };

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${trimmedKey}`,
          ...extraHeaders,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!res.ok) {
        const errSnippet = (await res.text().catch(() => "")).slice(0, 150);
        console.warn(
          `[AI Provider] ${providerName} HTTP ${res.status} (model=${model}, attempt=${attempt + 1}): ${errSnippet}`
        );
        if (shouldRetryStatus(res.status) && attempt < retries) {
          await sleep(400 * Math.pow(2, attempt));
          continue;
        }
        return null;
      }

      const data = await res.json();
      const text = data.choices?.[0]?.message?.content;
      if (!text) return null;

      logTokenUsage({ provider: providerName, model, task, tier, usage: data.usage });
      return {
        text: cleanJsonText(text),
        provider: providerName,
        model,
        usage: data.usage || null,
      };
    } catch (err) {
      console.warn(
        `[AI Provider] ${providerName} error (model=${model}, attempt=${attempt + 1}): ${err.message}`
      );
      if (attempt < retries) {
        await sleep(400 * Math.pow(2, attempt));
        continue;
      }
    }
  }

  return null;
};

/** Provider 2: Groq Cloud API (ultra-fast free tier). */
const callGroqJson = (args) =>
  callChatCompletionsJson({
    ...args,
    providerName: "groq",
    apiKey: process.env.GROQ_API_KEY,
    baseUrl: process.env.GROQ_BASE_URL || GROQ_API_BASE,
    model:
      args.tier === "fast"
        ? process.env.GROQ_FAST_MODEL || process.env.GROQ_MODEL || "llama-3.1-8b-instant"
        : process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  });

/** Provider 3: OpenRouter API (free `:free` models). */
const callOpenRouterJson = (args) =>
  callChatCompletionsJson({
    ...args,
    providerName: "openrouter",
    apiKey: process.env.OPENROUTER_API_KEY,
    baseUrl: process.env.OPENROUTER_BASE_URL || OPENROUTER_API_BASE,
    model:
      process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free",
    extraHeaders: {
      "X-Title": "Career Pivot Coach",
      ...(process.env.CLIENT_ORIGIN ? { "HTTP-Referer": process.env.CLIENT_ORIGIN } : {}),
    },
  });

/** Provider 4: Generic OpenAI-compatible API. */
const callOpenAICompatibleJson = (args) =>
  callChatCompletionsJson({
    ...args,
    providerName: "openai-compatible",
    apiKey: process.env.OPENAI_API_KEY,
    baseUrl: process.env.OPENAI_BASE_URL || DEFAULT_OPENAI_API_BASE,
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  });

// ─── Public Structured JSON Entry Point ───────────────────────────────────────

/**
 * Generates and validates structured JSON across the multi-provider fallback chain:
 *   Gemini (Pro/Flash) -> Groq -> OpenRouter -> OpenAI-compatible -> null
 *
 * @param {object} options
 * @param {string} options.task - Short task identifier (determines default tier & cache namespace)
 * @param {"heavy"|"fast"} [options.tier] - Optional explicit routing tier override
 * @param {string} [options.systemInstruction=""]
 * @param {string} options.userPrompt
 * @param {import("zod").ZodType} [options.schema] - Zod v4 schema to validate parsed JSON
 * @param {number} [options.temperature=0.2]
 * @param {number} [options.timeoutMs=15000]
 * @param {number} [options.retries=2]
 * @param {boolean} [options.useCache=true]
 * @returns {Promise<{ data: any, provider: string, model: string, tier: string, cached: boolean } | null>}
 */
export const generateStructuredJson = async ({
  task,
  tier: explicitTier = null,
  systemInstruction = "",
  userPrompt,
  schema,
  temperature = 0.2,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  retries = DEFAULT_RETRIES,
  useCache = true,
  useSemanticCache = true,
}) => {
  const startMs = Date.now();
  const tier = resolveTaskTier(task, explicitTier);
  const cachePayload = { task, tier, systemInstruction, userPrompt, temperature };
  const semanticNamespace = `${task}:${tier}:${SemanticCache.hashContext(systemInstruction)}`;

  if (useCache) {
    const cached = await aiCache.getAsync(`ai:${task}`, cachePayload);
    if (cached) {
      logTokenUsage({
        provider: cached.provider,
        model: cached.model,
        task,
        tier,
        cached: true,
      });
      recordAiCall({
        task,
        provider: cached.provider,
        cached: true,
        cacheType: "exact",
        latencyMs: Date.now() - startMs,
      });
      return { ...cached, cached: true, cacheType: "exact" };
    }

    if (useSemanticCache) {
      const semHit = semanticAiCache.get(semanticNamespace, userPrompt);
      if (semHit?.value) {
        logTokenUsage({
          provider: semHit.value.provider,
          model: semHit.value.model,
          task,
          tier,
          cached: true,
        });
        recordAiCall({
          task,
          provider: semHit.value.provider,
          cached: true,
          cacheType: "semantic",
          latencyMs: Date.now() - startMs,
        });
        return {
          ...semHit.value,
          cached: true,
          cacheType: "semantic",
          semanticSimilarity: semHit.similarity,
        };
      }
    }
  }

  // Exact free-tier fallback chain order
  const providers = [];
  if (isGeminiConfigured()) providers.push({ name: "gemini", fn: callGeminiJson });
  if (isGroqConfigured()) providers.push({ name: "groq", fn: callGroqJson });
  if (isOpenRouterConfigured()) providers.push({ name: "openrouter", fn: callOpenRouterJson });
  if (isOpenAICompatibleConfigured()) {
    providers.push({ name: "openai-compatible", fn: callOpenAICompatibleJson });
  }

  if (providers.length === 0) {
    return null;
  }

  if (!isWithinAiRateBudget()) {
    console.warn(`[AI Provider] Rate budget reached for task=${task}. Using deterministic fallback.`);
    return null;
  }

  for (let idx = 0; idx < providers.length; idx++) {
    const { name, fn: callProvider } = providers[idx];
    const rawResult = await callProvider({
      systemInstruction,
      userPrompt,
      temperature,
      timeoutMs,
      retries,
      task,
      tier,
    });
    if (!rawResult) {
      recordAiFailure({ provider: name });
      continue;
    }

    let parsedJson;
    try {
      parsedJson = JSON.parse(rawResult.text);
    } catch (err) {
      recordSchemaFailure();
      console.warn(
        `[AI Provider] JSON parse failed (task=${task}, provider=${rawResult.provider}, model=${rawResult.model}): ${err.message}`
      );
      continue;
    }

    if (schema) {
      const validation = schema.safeParse(parsedJson);
      if (!validation.success) {
        recordSchemaFailure();
        console.warn(
          `[AI Provider] Schema validation failed (task=${task}, provider=${rawResult.provider}, model=${rawResult.model}): ${validation.error.issues
            .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
            .join(", ")}`
        );
        continue;
      }
      parsedJson = validation.data;
    }

    const result = {
      data: parsedJson,
      provider: rawResult.provider,
      model: rawResult.model,
      tier,
      cached: false,
    };

    recordAiCall({
      task,
      provider: rawResult.provider,
      cached: false,
      latencyMs: Date.now() - startMs,
      usage: rawResult.usage,
      fallbackUsed: idx > 0,
    });

    if (useCache) {
      await aiCache.setAsync(`ai:${task}`, cachePayload, result);
      if (useSemanticCache) {
        semanticAiCache.set(semanticNamespace, userPrompt, result);
      }
    }

    return result;
  }

  return null;
};

// ─── Real-Time SSE Streaming Support (Phase A1) ───────────────────────────────

/**
 * Reads an HTTP SSE response body line-by-line, invoking `onPayload(jsonObj)`
 * for each parsed `data: {...}` frame until `[DONE]` or stream EOF.
 */
const consumeSseStream = async (res, onPayload) => {
  if (!res?.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(":")) continue;
        if (!trimmed.startsWith("data:")) continue;
        const raw = trimmed.slice(5).trim();
        if (!raw || raw === "[DONE]") continue;
        try {
          onPayload(JSON.parse(raw));
        } catch {
          // Ignore partial/malformed keepalive frames cleanly
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
};

const combineSignals = (timeoutMs, externalSignal) => {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  if (!externalSignal) return timeoutSignal;
  if (typeof AbortSignal.any === "function") {
    return AbortSignal.any([timeoutSignal, externalSignal]);
  }
  return timeoutSignal;
};

const streamGeminiText = async ({
  systemInstruction,
  userPrompt,
  temperature,
  timeoutMs,
  signal,
  task,
  tier,
  onToken,
}) => {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  const availableModels = await fetchVerifiedGeminiModels(apiKey, timeoutMs);
  if (availableModels.length === 0) return null;

  const candidateModels = buildGeminiModelOrder(tier, availableModels);
  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: systemInstruction ? `${systemInstruction}\n\n${userPrompt}` : userPrompt,
          },
        ],
      },
    ],
    generationConfig: { temperature },
  };

  for (const model of candidateModels) {
    if (signal?.aborted) return null;
    const endpoint = `${GEMINI_API_BASE}/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(
      apiKey
    )}`;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: combineSignals(timeoutMs, signal),
      });
      if (!res.ok) {
        const errSnippet = (await res.text().catch(() => "")).slice(0, 150);
        console.warn(`[AI Stream] Gemini HTTP ${res.status} (model=${model}): ${errSnippet}`);
        continue;
      }

      let fullText = "";
      let usage = null;
      await consumeSseStream(res, (chunk) => {
        const delta = chunk?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (delta) {
          fullText += delta;
          onToken?.(delta);
        }
        if (chunk?.usageMetadata) usage = chunk.usageMetadata;
      });

      if (fullText) {
        logTokenUsage({ provider: "gemini-stream", model, task, tier, usage });
        return { text: fullText, provider: "gemini", model, tier };
      }
    } catch (err) {
      if (signal?.aborted) return null;
      console.warn(`[AI Stream] Gemini error (model=${model}): ${err.message}`);
    }
  }
  return null;
};

const streamChatCompletionsText = async ({
  providerName,
  apiKey,
  baseUrl,
  model,
  extraHeaders = {},
  systemInstruction,
  userPrompt,
  temperature,
  timeoutMs,
  signal,
  task,
  tier,
  onToken,
}) => {
  const trimmedKey = (apiKey || "").trim();
  if (!trimmedKey || signal?.aborted) return null;

  const endpoint = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const messages = [];
  if (systemInstruction) messages.push({ role: "system", content: systemInstruction });
  messages.push({ role: "user", content: userPrompt });

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${trimmedKey}`,
        ...extraHeaders,
      },
      body: JSON.stringify({ model, temperature, stream: true, messages }),
      signal: combineSignals(timeoutMs, signal),
    });
    if (!res.ok) {
      const errSnippet = (await res.text().catch(() => "")).slice(0, 150);
      console.warn(`[AI Stream] ${providerName} HTTP ${res.status} (model=${model}): ${errSnippet}`);
      return null;
    }

    let fullText = "";
    await consumeSseStream(res, (chunk) => {
      const delta = chunk?.choices?.[0]?.delta?.content;
      if (delta) {
        fullText += delta;
        onToken?.(delta);
      }
    });

    if (fullText) {
      logTokenUsage({ provider: `${providerName}-stream`, model, task, tier, usage: null });
      return { text: fullText, provider: providerName, model, tier };
    }
  } catch (err) {
    if (!signal?.aborted) {
      console.warn(`[AI Stream] ${providerName} error (model=${model}): ${err.message}`);
    }
  }
  return null;
};

/**
 * Streams plain text tokens across the same multi-provider fallback chain:
 *   Gemini SSE -> Groq SSE -> OpenRouter SSE -> OpenAI-compatible SSE -> null
 */
export const streamText = async ({
  task = "chat",
  tier: explicitTier = null,
  systemInstruction = "",
  userPrompt,
  temperature = 0.3,
  timeoutMs = 25000,
  signal = null,
  onToken,
}) => {
  const tier = resolveTaskTier(task, explicitTier);
  const runners = [];

  if (isGeminiConfigured()) {
    runners.push(() =>
      streamGeminiText({
        systemInstruction,
        userPrompt,
        temperature,
        timeoutMs,
        signal,
        task,
        tier,
        onToken,
      })
    );
  }
  if (isGroqConfigured()) {
    runners.push(() =>
      streamChatCompletionsText({
        providerName: "groq",
        apiKey: process.env.GROQ_API_KEY,
        baseUrl: process.env.GROQ_BASE_URL || GROQ_API_BASE,
        model:
          tier === "fast"
            ? process.env.GROQ_FAST_MODEL || process.env.GROQ_MODEL || "llama-3.1-8b-instant"
            : process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        systemInstruction,
        userPrompt,
        temperature,
        timeoutMs,
        signal,
        task,
        tier,
        onToken,
      })
    );
  }
  if (isOpenRouterConfigured()) {
    runners.push(() =>
      streamChatCompletionsText({
        providerName: "openrouter",
        apiKey: process.env.OPENROUTER_API_KEY,
        baseUrl: process.env.OPENROUTER_BASE_URL || OPENROUTER_API_BASE,
        model:
          process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free",
        extraHeaders: {
          "X-Title": "Career Pivot Coach",
          ...(process.env.CLIENT_ORIGIN ? { "HTTP-Referer": process.env.CLIENT_ORIGIN } : {}),
        },
        systemInstruction,
        userPrompt,
        temperature,
        timeoutMs,
        signal,
        task,
        tier,
        onToken,
      })
    );
  }
  if (isOpenAIConfigured()) {
    runners.push(() =>
      streamChatCompletionsText({
        providerName: "openai-compatible",
        apiKey: process.env.OPENAI_API_KEY,
        baseUrl: process.env.OPENAI_BASE_URL || DEFAULT_OPENAI_API_BASE,
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        systemInstruction,
        userPrompt,
        temperature,
        timeoutMs,
        signal,
        task,
        tier,
        onToken,
      })
    );
  }

  if (!isWithinAiRateBudget()) {
    console.warn(`[AI Provider] Rate budget reached for stream task=${task}. Falling back.`);
    return null;
  }

  const streamStartMs = Date.now();
  for (let idx = 0; idx < runners.length; idx++) {
    if (signal?.aborted) return null;
    const res = await runners[idx]();
    if (res?.text) {
      recordStreamCall({
        task,
        provider: res.provider,
        latencyMs: Date.now() - streamStartMs,
        fallbackUsed: idx > 0,
      });
      return res;
    }
  }

  return null;
};

export { getAiTelemetrySnapshot };

// Tiny alias keeping readability clear inside provider assembly above
const isOpenAICompatibleConfigured = isOpenAIConfigured;

export default {
  isGeminiConfigured,
  isGroqConfigured,
  isOpenRouterConfigured,
  isOpenAIConfigured,
  isAnyAiProviderConfigured,
  getAiProviderStatus,
  getAiTelemetrySnapshot,
  resolveTaskTier,
  buildGeminiModelOrder,
  fetchVerifiedGeminiModels,
  resetGeminiModelCache,
  maskKey,
  redactPersonalInformation,
  generateStructuredJson,
  streamText,
};
