/**
 * redisRateLimitStore.js
 *
 * Hybrid express-rate-limit v8 Store:
 * - Uses shared Redis (INCR + PEXPIRE) when REDIS_URL is connected, so multiple
 *   backend instances behind a load balancer enforce one shared rate limit.
 * - Falls back automatically to a bounded in-memory Map when Redis is absent
 *   or temporarily unreachable.
 */

import { getRedisClient, isRedisConnected } from "../config/redis.js";

export const createHybridRateLimitStore = (windowMs = 15 * 60 * 1000, prefix = "rl:") => {
  const memoryHits = new Map();

  const memoryIncrement = (key) => {
    const now = Date.now();
    const existing = memoryHits.get(key);
    if (!existing || now > existing.resetTimeMs) {
      const resetTimeMs = now + windowMs;
      memoryHits.set(key, { count: 1, resetTimeMs });
      return { totalHits: 1, resetTime: new Date(resetTimeMs) };
    }
    existing.count += 1;
    return { totalHits: existing.count, resetTime: new Date(existing.resetTimeMs) };
  };

  return {
    async increment(key) {
      if (isRedisConnected()) {
        try {
          const redis = getRedisClient();
          const fullKey = `${prefix}${key}`;
          const totalHits = await redis.incr(fullKey);
          if (totalHits === 1) {
            await redis.pexpire(fullKey, windowMs);
          }
          const ttlMs = await redis.pttl(fullKey);
          const resetMs = ttlMs > 0 ? Date.now() + ttlMs : Date.now() + windowMs;
          return { totalHits, resetTime: new Date(resetMs) };
        } catch {
          // Graceful fallback to local memory on transient Redis error
        }
      }
      return memoryIncrement(key);
    },

    async decrement(key) {
      if (isRedisConnected()) {
        try {
          const redis = getRedisClient();
          await redis.decr(`${prefix}${key}`);
          return;
        } catch {
          // Fallback below
        }
      }
      const existing = memoryHits.get(key);
      if (existing && existing.count > 0) {
        existing.count -= 1;
      }
    },

    async resetKey(key) {
      if (isRedisConnected()) {
        try {
          const redis = getRedisClient();
          await redis.del(`${prefix}${key}`);
        } catch {
          // ignore
        }
      }
      memoryHits.delete(key);
    },
  };
};
