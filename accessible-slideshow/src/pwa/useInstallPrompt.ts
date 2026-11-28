import { useCallback, useEffect, useState } from 'react';

/** The non-standard event Chromium-based browsers fire when a page is installable. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface InstallPromptStatus {
  /** True once Chrome/Edge/Android offered a real, one-tap install prompt. */
  canInstall: boolean;
  /** True if the app is already running installed (standalone display mode). */
  isInstalled: boolean;
  /** Shows the captured native prompt. Resolves with the user's choice, or null if unavailable. */
  promptInstall: () => Promise<'accepted' | 'dismissed' | null>;
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    nav.standalone === true // iOS Safari's own flag once added to the Home Screen
  );
}

/**
 * Captures Chromium's `beforeinstallprompt` so we can offer a real "Install app"
 * button on Android/desktop Chrome. Safari (iOS/iPadOS/macOS) never fires this
 * event — there is no programmatic install API there, only the manual
 * Share > Add to Home Screen flow, which we explain in `HomeScreen` instead.
 */
export function useInstallPrompt(): InstallPromptStatus {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(isStandalone);

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferred(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferred) return null;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    return outcome;
  }, [deferred]);

  return { canInstall: deferred !== null, isInstalled, promptInstall };
}
