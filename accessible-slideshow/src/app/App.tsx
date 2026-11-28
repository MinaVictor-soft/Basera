import { useEffect, useRef } from 'react';
import { AnnouncerProvider, useAnnouncer } from '../a11y/Announcer';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { SkipLink } from '../components/SkipLink';
import { I18nProvider, useI18n } from '../i18n/I18nProvider';
import { usePwaStatus } from '../pwa/usePwaStatus';
import { HomeScreen } from '../screens/HomeScreen';
import { PhotosScreen } from '../screens/PhotosScreen';
import { ProjectProvider, useProject } from '../project/ProjectProvider';
import { useRoute } from './router';

function Shell() {
  const { route: urlRoute, navigate } = useRoute();
  const { t, lang } = useI18n();
  const { project, createProject } = useProject();
  // The photos screen needs a project. If the page was reloaded on it, go home.
  const route = urlRoute === 'photos' && !project ? 'home' : urlRoute;
  const pwa = usePwaStatus();
  const { announce } = useAnnouncer();
  const mainRef = useRef<HTMLElement>(null);
  const previousRoute = useRef(route);

  // Title follows both the screen and the language.
  useEffect(() => {
    document.title = route === 'home' ? t('appName') : `${t('photosTitle')} – ${t('appName')}`;
  }, [route, lang, t]);

  useEffect(() => {
    if (urlRoute === 'photos' && !project) navigate('home', { replace: true });
  }, [urlRoute, project, navigate]);

  // Screen change: move focus to the new screen's heading so TalkBack/VoiceOver
  // read where the user is. Compared against the previous route (not a "first render"
  // flag) so it never steals focus on load, even under React StrictMode.
  useEffect(() => {
    if (previousRoute.current === route) return;
    previousRoute.current = route;
    mainRef.current?.querySelector<HTMLElement>('[data-screen-heading]')?.focus();
  }, [route]);

  useEffect(() => {
    if (pwa.offlineReady) announce(t('announceOffline'));
  }, [pwa.offlineReady, announce, t]);

  useEffect(() => {
    if (pwa.needRefresh) announce(t('announceUpdate'));
  }, [pwa.needRefresh, announce, t]);

  return (
    <>
      <SkipLink />
      <header className="top-bar">
        <LanguageSwitch />
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className="page">
        {route === 'home' ? (
          <HomeScreen
            onCreate={() => {
              createProject();
              navigate('photos');
            }}
            pwa={pwa}
          />
        ) : (
          <PhotosScreen onBack={() => navigate('home')} />
        )}
      </main>
    </>
  );
}

export function App() {
  return (
    <I18nProvider>
      <AnnouncerProvider>
        <ProjectProvider>
          <Shell />
        </ProjectProvider>
      </AnnouncerProvider>
    </I18nProvider>
  );
}
