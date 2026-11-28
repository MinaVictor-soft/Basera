import { useCallback, useEffect, useState } from 'react';

/**
 * Tiny hash router. Hash URLs mean:
 *  - the browser / Android system Back button works,
 *  - it runs on any static host with no server rewrite rules.
 * Later steps add routes here (durations, audio, preview, ...).
 */
export type Route = 'home' | 'photos';

const PATHS: Record<Route, string> = { home: '#/', photos: '#/photos' };

function parse(hash: string): Route {
  return hash === PATHS.photos ? 'photos' : 'home';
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
