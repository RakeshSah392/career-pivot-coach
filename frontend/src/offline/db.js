/**
 * offline/db.js
 *
 * Lightweight zero-dependency IndexedDB wrapper with two stores:
 *  - `kv`: local cache for roadmaps, DSA progress, bookmarks, game stats, tracker snapshots
 *  - `syncQueue`: FIFO mutation queue flushed automatically when connectivity returns
 */

const DB_NAME = 'career-pivot-coach-v2';
const DB_VERSION = 1;
const KV_STORE = 'kv';
const QUEUE_STORE = 'syncQueue';

let dbPromise = null;

const hasIndexedDB = () => typeof indexedDB !== 'undefined';

export const openOfflineDb = () => {
  if (!hasIndexedDB()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(KV_STORE)) {
        db.createObjectStore(KV_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        db.createObjectStore(QUEUE_STORE, { keyPath: 'id', autoIncrement: true });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });

  return dbPromise;
};

export const idbGet = async (key) => {
  const db = await openOfflineDb();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(KV_STORE, 'readonly');
    const req = tx.objectStore(KV_STORE).get(key);
    req.onsuccess = () => resolve(req.result ? req.result.value : null);
    req.onerror = () => resolve(null);
  });
};

export const idbSet = async (key, value) => {
  const db = await openOfflineDb();
  if (!db) return false;
  return new Promise((resolve) => {
    const tx = db.transaction(KV_STORE, 'readwrite');
    tx.objectStore(KV_STORE).put({ key, value, updatedAt: Date.now() });
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
};

export const idbEnqueue = async (mutation) => {
  const db = await openOfflineDb();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(QUEUE_STORE, 'readwrite');
    const req = tx.objectStore(QUEUE_STORE).add({
      ...mutation,
      queuedAt: Date.now(),
    });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
};

export const idbListQueue = async () => {
  const db = await openOfflineDb();
  if (!db) return [];
  return new Promise((resolve) => {
    const tx = db.transaction(QUEUE_STORE, 'readonly');
    const req = tx.objectStore(QUEUE_STORE).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => resolve([]);
  });
};

export const idbDeleteQueueItem = async (id) => {
  const db = await openOfflineDb();
  if (!db) return false;
  return new Promise((resolve) => {
    const tx = db.transaction(QUEUE_STORE, 'readwrite');
    tx.objectStore(QUEUE_STORE).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
};
