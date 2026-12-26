/**
 * cache.js
 *
 * Lightweight, bounded, TTL-aware in-memory hash cache for repeated JD parses
 * and AI calls. Keys are SHA-256 digests so raw PII or API keys are never stored.
 */

import crypto from "crypto";
import { getRedisClient, isRedisConnected } from "../config/redis.js";

const DEFAULT_TTL_MS = 1000 * 60 * 30; // 30 minutes
const DEFAULT_MAX_ENTRIES = 200;

class HashCache {
  constructor({ ttlMs = DEFAULT_TTL_MS, maxEntries = DEFAULT_MAX_ENTRIES } = {}) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
    this.store = new Map();
    this.stats = { hits: 0, misses: 0, sets: 0 };
  }

  hashKey(namespace, payload) {
    const raw =
      typeof payload === "string" ? payload : JSON.stringify(payload ?? "");
    const digest = crypto.createHash("sha256").update(raw).digest("hex");
    return `${namespace}:${digest}`;
  }

  get(namespace, payload) {
    const key = this.hashKey(namespace, payload);
    const entry = this.store.get(key);
    if (!entry) {
      this.stats.misses++;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.stats.misses++;
      return null;
    }
    // Refresh LRU order
    this.store.delete(key);
    this.store.set(key, entry);
    this.stats.hits++;
    return entry.value;
  }

  set(namespace, payload, value, ttlMs = this.ttlMs) {
    const key = this.hashKey(namespace, payload);
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
    this.stats.sets++;
    return value;
  }

  clear(namespace = null) {
    if (!namespace) {
      this.store.clear();
      return;
    }
    const prefix = `${namespace}:`;
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  getStats() {
    return {
      ...this.stats,
      size: this.store.size,
      maxEntries: this.maxEntries,
      redisConnected: isRedisConnected(),
    };
  }

  /**
   * Two-tier async lookup: checks local L1 LRU first, then shared Redis L2
   * if REDIS_URL is connected (populating L1 on hit).
   */
  async getAsync(namespace, payload) {
    const localHit = this.get(namespace, payload);
    if (localHit !== null) return localHit;

    if (!isRedisConnected()) return null;
    try {
      const redis = getRedisClient();
      const key = `cache:${this.hashKey(namespace, payload)}`;
      const raw = await redis.get(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      this.set(namespace, payload, parsed, this.ttlMs);
      this.stats.hits++;
      return parsed;
    } catch {
      return null;
    }
  }

  /**
   * Two-tier async write: writes to local L1 LRU and shared Redis L2 (with PX TTL).
   */
  async setAsync(namespace, payload, value, ttlMs = this.ttlMs) {
    this.set(namespace, payload, value, ttlMs);
    if (!isRedisConnected()) return value;
    try {
      const redis = getRedisClient();
      const key = `cache:${this.hashKey(namespace, payload)}`;
      await redis.set(key, JSON.stringify(value), "PX", ttlMs);
    } catch {
      // Non-blocking: L1 local cache still holds the entry
    }
    return value;
  }
}

export const aiCache = new HashCache({ ttlMs: 1000 * 60 * 30, maxEntries: 200 });
export const jdParseCache = new HashCache({ ttlMs: 1000 * 60 * 60, maxEntries: 300 });

export default {
  HashCache,
  aiCache,
  jdParseCache,
};
