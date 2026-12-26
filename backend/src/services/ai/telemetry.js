/**
 * telemetry.js
 *
 * Lightweight, privacy-safe AI observability & cost-guardrail telemetry.
 * Tracks aggregate call counts, cache hit rates (exact + semantic), provider
 * fallback statistics, schema failures, token totals, and average latency.
 *
 * Strictly zero secrets, zero raw prompts, and zero user PII are ever stored.
 */

const createInitialState = () => ({
  startedAt: new Date().toISOString(),
  totalRequests: 0,
  liveProviderCalls: 0,
  streamRequests: 0,
  cacheHits: {
    exact: 0,
    semantic: 0,
    total: 0,
  },
  cacheMisses: 0,
  fallbackCount: 0,
  schemaValidationFailures: 0,
  totalTokens: {
    prompt: 0,
    completion: 0,
    total: 0,
  },
  latencyMsSum: 0,
  latencySamples: 0,
  providerSuccessCounts: {},
  providerFailureCounts: {},
  perTaskCounts: {},
});

let state = createInitialState();

// Sliding 60-second window timestamps for runaway-loop cost guardrail
const recentLiveCallTimestamps = [];

const normalizeUsage = (usage) => {
  if (!usage || typeof usage !== "object") return { prompt: 0, completion: 0, total: 0 };
  const prompt = Number(usage.promptTokenCount ?? usage.prompt_tokens ?? 0) || 0;
  const completion = Number(usage.candidatesTokenCount ?? usage.completion_tokens ?? 0) || 0;
  const total = Number(usage.totalTokenCount ?? usage.total_tokens ?? prompt + completion) || 0;
  return { prompt, completion, total };
};

export const recordAiCall = ({
  task = "unknown",
  provider = "unknown",
  cached = false,
  cacheType = null,
  latencyMs = 0,
  usage = null,
  fallbackUsed = false,
} = {}) => {
  state.totalRequests += 1;
  state.perTaskCounts[task] = (state.perTaskCounts[task] || 0) + 1;

  const safeLatency = Math.max(0, Number(latencyMs) || 0);
  state.latencyMsSum += safeLatency;
  state.latencySamples += 1;

  if (cached) {
    state.cacheHits.total += 1;
    if (cacheType === "semantic") {
      state.cacheHits.semantic += 1;
    } else {
      state.cacheHits.exact += 1;
    }
    return;
  }

  state.cacheMisses += 1;
  state.liveProviderCalls += 1;
  if (fallbackUsed) state.fallbackCount += 1;

  if (provider) {
    state.providerSuccessCounts[provider] = (state.providerSuccessCounts[provider] || 0) + 1;
  }

  const tokens = normalizeUsage(usage);
  state.totalTokens.prompt += tokens.prompt;
  state.totalTokens.completion += tokens.completion;
  state.totalTokens.total += tokens.total;

  recentLiveCallTimestamps.push(Date.now());
};

export const recordStreamCall = ({
  task = "stream",
  provider = "unknown",
  latencyMs = 0,
  fallbackUsed = false,
} = {}) => {
  state.totalRequests += 1;
  state.streamRequests += 1;
  state.liveProviderCalls += 1;
  state.perTaskCounts[task] = (state.perTaskCounts[task] || 0) + 1;

  if (fallbackUsed) state.fallbackCount += 1;
  if (provider) {
    state.providerSuccessCounts[provider] = (state.providerSuccessCounts[provider] || 0) + 1;
  }

  const safeLatency = Math.max(0, Number(latencyMs) || 0);
  state.latencyMsSum += safeLatency;
  state.latencySamples += 1;
  recentLiveCallTimestamps.push(Date.now());
};

export const recordAiFailure = ({ provider = "unknown" } = {}) => {
  if (!provider) return;
  state.providerFailureCounts[provider] = (state.providerFailureCounts[provider] || 0) + 1;
};

export const recordSchemaFailure = () => {
  state.schemaValidationFailures += 1;
};

/**
 * Checks whether live upstream AI calls are within the per-minute soft budget
 * (`AI_MAX_CALLS_PER_MINUTE`, default 120) to protect free-tier quotas against loops.
 */
export const isWithinAiRateBudget = () => {
  const limit = Number(process.env.AI_MAX_CALLS_PER_MINUTE || 120);
  if (!Number.isFinite(limit) || limit <= 0) return true;

  const cutoff = Date.now() - 60_000;
  while (recentLiveCallTimestamps.length > 0 && recentLiveCallTimestamps[0] < cutoff) {
    recentLiveCallTimestamps.shift();
  }
  return recentLiveCallTimestamps.length < limit;
};

export const getAiTelemetrySnapshot = () => {
  const totalCacheChecks = state.cacheHits.total + state.cacheMisses;
  const cacheHitRate =
    totalCacheChecks > 0
      ? Number(((state.cacheHits.total / totalCacheChecks) * 100).toFixed(1))
      : 0;
  const avgLatencyMs =
    state.latencySamples > 0 ? Math.round(state.latencyMsSum / state.latencySamples) : 0;

  return {
    startedAt: state.startedAt,
    totalRequests: state.totalRequests,
    liveProviderCalls: state.liveProviderCalls,
    streamRequests: state.streamRequests,
    cacheHits: { ...state.cacheHits },
    cacheMisses: state.cacheMisses,
    cacheHitRatePercent: cacheHitRate,
    fallbackCount: state.fallbackCount,
    schemaValidationFailures: state.schemaValidationFailures,
    avgLatencyMs,
    totalTokens: { ...state.totalTokens },
    providerSuccessCounts: { ...state.providerSuccessCounts },
    providerFailureCounts: { ...state.providerFailureCounts },
    perTaskCounts: { ...state.perTaskCounts },
  };
};

export const resetAiTelemetry = () => {
  state = createInitialState();
  recentLiveCallTimestamps.length = 0;
};

export default {
  recordAiCall,
  recordStreamCall,
  recordAiFailure,
  recordSchemaFailure,
  isWithinAiRateBudget,
  getAiTelemetrySnapshot,
  resetAiTelemetry,
};
