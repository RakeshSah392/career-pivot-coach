import { useState, useEffect, useCallback } from 'react';
import { subscribeSyncStatus, flushSyncQueue } from './syncQueue.js';

/**
 * Tracks browser online/offline state and IndexedDB sync queue status.
 * Automatically flushes queued offline changes when connectivity returns.
 */
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const flushNow = useCallback(() => flushSyncQueue(), []);

  useEffect(() => {
    const unsub = subscribeSyncStatus(({ pendingCount: count, syncing: busy }) => {
      setPendingCount(count);
      setSyncing(busy);
    });

    const handleOnline = () => {
      setIsOnline(true);
      flushSyncQueue();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (navigator.onLine) {
      flushSyncQueue();
    }

    return () => {
      unsub();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, pendingCount, syncing, flushNow };
};
