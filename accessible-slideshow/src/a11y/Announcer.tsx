import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export type Politeness = 'polite' | 'assertive';

interface AnnouncerApi {
  /**
   * Speak a message through the screen reader without moving focus.
   * Use "polite" for confirmations (moved, added, saved) and
   * "assertive" only for errors or things that need immediate attention.
   */
  announce: (message: string, politeness?: Politeness) => void;
}

const AnnouncerContext = createContext<AnnouncerApi | null>(null);

/**
 * Two live regions that exist in the DOM from first load.
 * (Live regions added at the same moment as their text are
 * often skipped by VoiceOver and TalkBack.)
 *
 * The text is cleared and re-set so the same message can be announced twice in a row.
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [polite, setPolite] = useState('');
  const [assertive, setAssertive] = useState('');
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const announce = useCallback((message: string, politeness: Politeness = 'polite') => {
    const set = politeness === 'assertive' ? setAssertive : setPolite;
    set('');
    const id = window.setTimeout(() => set(message), 60);
    timers.current.push(id);
  }, []);

  const api = useMemo(() => ({ announce }), [announce]);

  return (
    <AnnouncerContext.Provider value={api}>
      {children}
      <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true" data-testid="live-polite">
        {polite}
      </div>
      <div className="visually-hidden" role="alert" aria-live="assertive" aria-atomic="true" data-testid="live-assertive">
        {assertive}
      </div>
    </AnnouncerContext.Provider>
  );
}

export function useAnnouncer(): AnnouncerApi {
  const ctx = useContext(AnnouncerContext);
  if (!ctx) throw new Error('useAnnouncer must be used inside <AnnouncerProvider>');
  return ctx;
}
