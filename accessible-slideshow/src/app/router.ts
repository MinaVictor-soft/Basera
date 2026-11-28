import { useCallback, useEffect, useState } from 'react';

/**
 * Tiny hash router. Hash URLs mean:
 *  - the browser / Android system Back button works,
 *  - it runs on any static host with no server rewrite rules.
 * Later steps add routes here (durations, audio, preview, ...).
 */
export type Route = 'home' | 'photos' | 'durations' | 'audio' | 'export';

const PATHS: Record<Route, string> = {
  home: '#/',
  photos: '#/photos',
  durations: '#/durations',
  audio: '#/audio',
  export: '#/export',
};

function parse(hash: string): Route {
  if (hash === PATHS.photos) return 'photos';
  if (hash === PATHS.durations) return 'durations';
  if (hash === PATHS.audio) return 'audio';
  if (hash === PATHS.export) return 'export';
  return 'home';
}

export function useRoute(): { route: Route; navigate: (to: Route, opts?: { replace?: boolean }) => void } {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((to: Route, opts?: { replace?: boolean }) => {
    if (window.location.hash === PATHS[to]) return;
    if (opts?.replace) window.location.replace(PATHS[to]);
    else window.location.hash = PATHS[to];
  }, []);

  return { route, navigate };
}
