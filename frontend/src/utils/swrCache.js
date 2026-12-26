/**
 * swrCache.js
 *
 * Lightweight Stale-While-Revalidate (SWR) client cache backed by an in-memory
 * Map + sessionStorage (tab-scoped, cleared on browser tab close).
 * Lets pages like Dashboard render in 0ms on navigation while silently
 * refreshing fresh data from the API in the background.
 */

const memoryStore = new Map();
const STORAGE_PREFIX = 'cpc_swr_v1:';
const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes

export const getCachedSwr = (key) => {
  if (!key) return null;
  const now = Date.now();

  const memHit = memoryStore.get(key);
  if (memHit) {
    if (now <= memHit.expiresAt) return memHit.value;
    memoryStore.delete(key);
  }

  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || now > parsed.expiresAt) {
      sessionStorage.removeItem(`${STORAGE_PREFIX}${key}`);
      return null;
    }
    memoryStore.set(key, parsed);
    return parsed.value;
  } catch {
    return null;
  }
};

export const setCachedSwr = (key, value, ttlMs = DEFAULT_TTL_MS) => {
  if (!key) return;
  const entry = { value, expiresAt: Date.now() + ttlMs };
  memoryStore.set(key, entry);
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore sessionStorage quota limits
  }
};

export const clearSwrCache = (prefix = '') => {
  for (const k of memoryStore.keys()) {
    if (!prefix || k.startsWith(prefix)) memoryStore.delete(k);
  }
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(`${STORAGE_PREFIX}${prefix}`)) {
        sessionStorage.removeItem(k);
      }
    }
  } catch {
    // Ignore storage access errors
  }
};
