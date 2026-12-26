/**
 * offline/syncQueue.js
 *
 * Queues offline mutations (milestone ticks, DSA progress, game scores, tracker edits)
 * in IndexedDB and auto-flushes them once the browser reconnects.
 */

import { idbEnqueue, idbListQueue, idbDeleteQueueItem } from './db.js';
import { practiceApi, roadmapApi, trackerApi } from '../api/client.js';

const listeners = new Set();

const notify = async (syncing = false) => {
  const items = await idbListQueue();
  for (const fn of listeners) {
    fn({ pendingCount: items.length, syncing });
  }
};

export const subscribeSyncStatus = (fn) => {
  listeners.add(fn);
  notify(false);
  return () => listeners.delete(fn);
};

export const enqueueMutation = async ({ type, email, payload }) => {
  await idbEnqueue({ type, email, payload });
  await notify(false);
};

const replayItem = async (item) => {
  const { type, email, payload } = item;
  switch (type) {
    case 'dsa_progress':
      return practiceApi.updateProgress(email, payload.questionId, payload.patch);
    case 'game_score':
      return practiceApi.saveGameScore(email, payload.gameId, payload.data);
    case 'milestone_update':
      return roadmapApi.updateMilestone(
        email,
        payload.roadmapId,
        payload.milestoneId,
        payload.data
      );
    case 'tracker_update':
      return trackerApi.updateApplication(email, payload.id, payload.data);
    default:
      return null;
  }
};

let flushing = false;

export const flushSyncQueue = async () => {
  if (flushing || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return { flushed: 0, remaining: (await idbListQueue()).length };
  }

  flushing = true;
  await notify(true);
  let flushed = 0;
  let remaining;

  try {
    const items = await idbListQueue();
    for (const item of items) {
      try {
        await replayItem(item);
        await idbDeleteQueueItem(item.id);
        flushed++;
      } catch (err) {
        // Keep item queued on network/transient errors; drop permanently on 4xx client errors
        if (err?.status >= 400 && err?.status < 500 && err?.status !== 408 && err?.status !== 429) {
          await idbDeleteQueueItem(item.id);
        } else {
          break;
        }
      }
    }
  } finally {
    flushing = false;
    remaining = (await idbListQueue()).length;
    await notify(false);
  }

  return { flushed, remaining };
};
