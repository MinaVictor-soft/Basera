import { useCallback, useEffect, useRef, useState } from 'react';

export interface PwaStatus {
  /** The app shell is cached; it will open without a connection. */
  offlineReady: boolean;
  /** A newer version is downloaded and waiting. We never reload on our own. */
  needRefresh: boolean;
  applyUpdate: () => void;
}

type UpdateSW = (reloadPage?: boolean) => Promise<void>;

/**
 * Registers the service worker (production builds only).
 * Updates are opt-in so the page never reloads under a screen reader user.
 */
export function usePwaStatus(): PwaStatus {
  const [offlineReady, setOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const updateSW = useRef<UpdateSW | null>(null);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    let cancelled = false;
    import('virtual:pwa-register')
      .then(({ registerSW }) => {
        if (cancelled) return;
        updateSW.current = registerSW({
          onOfflineReady: () => setOfflineReady(true),
          onNeedRefresh: () => setNeedRefresh(true),
        });
      })
      .catch(() => {
        /* The service worker is an enhancement; the app still works without it. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const applyUpdate = useCallback(() => {
    void updateSW.current?.(true);
  }, []);

  return { offlineReady, needRefresh, applyUpdate };
}
