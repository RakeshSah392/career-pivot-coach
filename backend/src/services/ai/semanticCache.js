/**
 * semanticCache.js
 *
 * Bounded, TTL-aware in-memory Semantic Prompt Cache.
 *
 * Unlike exact SHA-256 hash caching, `SemanticCache` matches near-identical or
 * lightly reworded prompts (e.g. "How does 2-step ATS work?" vs "how does the
 * 2 step ats optimizer work") using fast, offline unigram + bigram cosine
 * similarity scoped strictly by `namespace` (task + tier + context hash) so
 * different tasks or user contexts never cross-contaminate.
 */

import crypto from "crypto";

const DEFAULT_TTL_MS = 1000 * 60 * 30; // 30 minutes
const DEFAULT_MAX_ENTRIES = 150;
const DEFAULT_THRESHOLD = 0.86;

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "to", "of", "in", "on", "for",
  "with", "and", "or", "it", "this", "that", "my", "your", "please", "can", "you",
]);

const tokenizeNormalized = (text = "") => {
  const words = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));

  const features = new Map();
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    features.set(w, (features.get(w) || 0) + 1);
    if (i + 1 < words.length) {
      const bigram = `${w}_${words[i + 1]}`;
      features.set(bigram, (features.get(bigram) || 0) + 0.8);
    }
  }
  return features;
};

const featureCosineSimilarity = (mapA, mapB) => {
  if (!mapA || !mapB || mapA.size === 0 || mapB.size === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [k, v] of mapA.entries()) {
    normA += v * v;
    if (mapB.has(k)) dot += v * mapB.get(k);
  }
  for (const v of mapB.values()) normB += v * v;
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
};

export class SemanticCache {
  constructor({
    ttlMs = DEFAULT_TTL_MS,
    maxEntries = DEFAULT_MAX_ENTRIES,
    threshold = DEFAULT_THRESHOLD,
  } = {}) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
    this.threshold = threshold;
    this.buckets = new Map(); // namespace -> Array<entry>
    this.stats = { hits: 0, misses: 0, sets: 0 };
  }

  static hashContext(contextObj) {
    return crypto
      .createHash("sha256")
      .update(JSON.stringify(contextObj ?? ""))
      .digest("hex")
      .slice(0, 16);
  }

  get(namespace, queryText, { threshold = this.threshold } = {}) {
    const entries = this.buckets.get(namespace);
    if (!entries || entries.length === 0) {
      this.stats.misses++;
      return null;
    }

    const now = Date.now();
    const queryFeatures = tokenizeNormalized(queryText);
    if (queryFeatures.size === 0) {
      this.stats.misses++;
      return null;
    }

    let bestEntry = null;
    let bestScore = 0;

    // Prune expired entries while scanning
    const alive = [];
    for (const entry of entries) {
      if (now > entry.expiresAt) continue;
      alive.push(entry);
      const sim = featureCosineSimilarity(queryFeatures, entry.features);
      if (sim >= threshold && sim > bestScore) {
        bestScore = sim;
        bestEntry = entry;
      }
    }

    if (alive.length === 0) {
      this.buckets.delete(namespace);
    } else if (alive.length !== entries.length) {
      this.buckets.set(namespace, alive);
    }

    if (!bestEntry) {
      this.stats.misses++;
      return null;
    }

    this.stats.hits++;
    return {
      value: bestEntry.value,
      similarity: Number(bestScore.toFixed(4)),
    };
  }

  set(namespace, queryText, value, ttlMs = this.ttlMs) {
    const features = tokenizeNormalized(queryText);
    if (features.size === 0) return value;

    const entries = this.buckets.get(namespace) || [];
    entries.push({
      features,
      value,
      expiresAt: Date.now() + ttlMs,
    });

    while (entries.length > this.maxEntries) {
      entries.shift();
    }
    this.buckets.set(namespace, entries);
    this.stats.sets++;
    return value;
  }

  clear(namespace = null) {
    if (!namespace) {
      this.buckets.clear();
      return;
    }
    this.buckets.delete(namespace);
  }

  getStats() {
    let totalEntries = 0;
    for (const arr of this.buckets.values()) totalEntries += arr.length;
    return {
      ...this.stats,
      namespaces: this.buckets.size,
      totalEntries,
      maxEntriesPerNamespace: this.maxEntries,
    };
  }
}

export const semanticAiCache = new SemanticCache({
  ttlMs: 1000 * 60 * 30,
  maxEntries: 150,
  threshold: 0.86,
});

export default {
  SemanticCache,
  semanticAiCache,
};
