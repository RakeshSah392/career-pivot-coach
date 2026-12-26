import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Cpu,
  Zap,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  Database,
  Activity,
  Sparkles,
} from 'lucide-react';
import { systemApi } from '../../api/client.js';

/**
 * Live AI Systems & RAG Observability Modal.
 * Surfaces safe, privacy-preserving backend telemetry from `/api/health`:
 *  - Active free-tier fallback chain (`Gemini -> Groq -> OpenRouter -> OpenAI -> Deterministic`)
 *  - Exact + Semantic Cache hit rate, avg latency (ms), token usage, and fallback counts
 *  - Security & AI Eval readiness badges
 */
export const AiObservabilityModal = ({ isOpen, onClose }) => {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await systemApi.getHealth();
      setHealth(res);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to load live AI telemetry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchMetrics();
    }
  }, [isOpen, fetchMetrics]);

  if (!isOpen) return null;

  const providers = health?.aiProviders || {};
  const telemetry = health?.aiTelemetry || {};
  const cacheHits = telemetry.cacheHits || { exact: 0, semantic: 0, total: 0 };
  const tokens = telemetry.totalTokens || { prompt: 0, completion: 0, total: 0 };

  const chainSteps = [
    { id: 'gemini', label: 'Google Gemini (Pro / Flash)', active: Boolean(providers.gemini) },
    { id: 'groq', label: 'Groq (Llama 3.3 70B / 8B)', active: Boolean(providers.groq) },
    { id: 'openrouter', label: 'OpenRouter (:free)', active: Boolean(providers.openrouter) },
    { id: 'openai', label: 'OpenAI-Compatible', active: Boolean(providers.openai) },
    { id: 'deterministic', label: 'Deterministic Offline Engine', active: true },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                AI Systems &amp; RAG Observability
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Live telemetry from <code className="font-mono">/api/health</code> — zero secrets, zero PII stored
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchMetrics}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI observability modal"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5 max-h-[78vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Metric Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
              <div className="text-[10px] uppercase font-semibold text-slate-500 flex items-center gap-1">
                <Activity className="w-3 h-3 text-indigo-500" /> AI Requests
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {telemetry.totalRequests ?? 0}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {telemetry.liveProviderCalls ?? 0} live · {telemetry.streamRequests ?? 0} streamed
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
              <div className="text-[10px] uppercase font-semibold text-slate-500 flex items-center gap-1">
                <Zap className="w-3 h-3 text-emerald-500" /> Cache Hit Rate
              </div>
              <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {telemetry.cacheHitRatePercent ?? 0}%
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {cacheHits.exact} exact · {cacheHits.semantic} semantic
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
              <div className="text-[10px] uppercase font-semibold text-slate-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Avg Latency
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {telemetry.avgLatencyMs ?? 0} ms
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {telemetry.fallbackCount ?? 0} fallbacks · {telemetry.schemaValidationFailures ?? 0} schema errs
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
              <div className="text-[10px] uppercase font-semibold text-slate-500 flex items-center gap-1">
                <Database className="w-3 h-3 text-cyan-500" /> Total Tokens
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {(tokens.total ?? 0).toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {tokens.prompt ?? 0} in · {tokens.completion ?? 0} out
              </div>
            </div>
          </div>

          {/* Provider Fallback Chain */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Multi-Provider Fallback Chain (Task-Tiered Routing)
            </div>
            <div className="flex flex-wrap gap-2">
              {chainSteps.map((step, idx) => (
                <div
                  key={step.id}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border ${
                    step.active
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span className="text-[10px] font-bold opacity-70">{idx + 1}.</span>
                  <span>{step.label}</span>
                  {step.active && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                </div>
              ))}
            </div>
          </div>

          {/* Production Guardrails */}
          <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-2">
            <div className="text-xs font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Production AI &amp; Security Architecture
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-700 dark:text-slate-300">
              <li>• Hybrid RAG: Dense Embeddings + BM25 (RRF k=60)</li>
              <li>• Strict Zod v4 JSON schema enforcement on every call</li>
              <li>• PII redaction (emails/phones stripped before AI)</li>
              <li>• Anti-buzzword &amp; misconception grading caps (&le;40)</li>
              <li>• Automated 16-case Golden Dataset AI Evals</li>
              <li>• Rotating HttpOnly Refresh Tokens + Reuse Detection</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
