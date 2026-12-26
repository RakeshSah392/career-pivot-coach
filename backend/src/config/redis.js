/**
 * redis.js
 *
 * Optional shared Redis client (ioredis) for multi-instance horizontal scaling
 * of rate limiting and AI response caching.
 *
 * If REDIS_URL is not configured, returns null cleanly so the server runs
 * seamlessly on single-instance in-memory stores with zero errors.
 */

import Redis from "ioredis";

let redisClient = null;
let initAttempted = false;
let lastErrorLoggedAt = 0;

export const getRedisClient = () => {
  if (initAttempted) return redisClient;
  initAttempted = true;

  const url = String(process.env.REDIS_URL || "").trim();
  if (!url) {
    return null;
  }

  try {
    redisClient = new Redis(url, {
      maxRetriesPerRequest: 2,
      enableReadyCheck: true,
      lazyConnect: false,
      retryStrategy: (times) => Math.min(times * 500, 5000),
    });

    redisClient.on("connect", () => {
      console.log("✅ Redis connected for shared rate-limiting & AI cache.");
    });

    redisClient.on("error", (err) => {
      const now = Date.now();
      if (now - lastErrorLoggedAt > 30_000) {
        lastErrorLoggedAt = now;
        console.warn("⚠️  Redis unavailable, using in-memory fallback:", err.message);
      }
    });
  } catch (err) {
    console.warn("⚠️  Failed to initialize Redis client:", err.message);
    redisClient = null;
  }

  return redisClient;
};

export const isRedisConnected = () => {
  const client = getRedisClient();
  return Boolean(client && client.status === "ready");
};

export const getRedisStatus = () => {
  const configured = Boolean(String(process.env.REDIS_URL || "").trim());
  return {
    configured,
    connected: isRedisConnected(),
    mode: isRedisConnected() ? "redis" : "in-memory-fallback",
  };
};
