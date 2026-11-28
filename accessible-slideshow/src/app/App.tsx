import { useEffect, useRef } from 'react';
import { AnnouncerProvider, useAnnouncer } from '../a11y/Announcer';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { SkipLink } from '../components/SkipLink';
import { I18nProvider, useI18n } from '../i18n/I18nProvider';
import type { StringKey } from '../i18n/strings';
import { useInstallPrompt } from '../pwa/useInstallPrompt';
import { usePwaStatus } from '../pwa/usePwaStatus';
import { AudioScreen } from '../screens/AudioScreen';
import { DurationsScreen } from '../screens/DurationsScreen';
import { ExportScreen } from '../screens/ExportScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { PhotosScreen } from '../screens/PhotosScreen';
import { ProjectProvider, useProject } from '../project/ProjectProvider';
import { useRoute } from './router';

const TITLE_KEY: Record<'photos' | 'durations' | 'audio' | 'export', StringKey> = {
  photos: 'photosTitle',
  durations: 'durationsTitle',
  audio: 'audioTitle',
  export: 'exportTitle',
};

function Shell() {
  const { route: urlRoute, navigate } = useRoute();
  const { t, lang } = useI18n();
  const { project, loaded, createProject, openProject } = useProject();
  // Every screen except home needs a project. While storage hasn't been checked yet, stay on
  // the requested route without judging it yet, so a reload doesn't flash back to home before
  // a saved project has had a chance to load (see ProjectProvider).
  const route = urlRoute === 'home' ? 'home' : !loaded ? null : project ? urlRoute : 'home';
  const pwa = usePwaStatus();
  const install = useInstallPrompt();
  const { announce } = useAnnouncer();
  const mainRef = useRef<HTMLElement>(null);
  const previousRoute = useRef(route);

  // Title follows both the screen and the language.
  useEffect(() => {
    document.title = !route || route === 'home' ? t('appName') : `${t(TITLE_KEY[route])} – ${t('appName')}`;
  }, [route, lang, t]);

  useEffect(() => {
    if (loaded && urlRoute !== 'home' && !project) navigate('home', { replace: true });
  }, [loaded, urlRoute, project, navigate]);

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
      <Header showHomeButton={route !== 'home'} onGoHome={() => navigate('home')} />
      <main id="main" ref={mainRef} tabIndex={-1} className="page">
        {route === 'home' && (
          <HomeScreen
            onCreate={() => {
              createProject();
              navigate('photos');
            }}
            onOpenProject={(id) => {
              openProject(id);
              navigate('photos');
            }}
            pwa={pwa}
            install={install}
          />
        )}
        {route === 'photos' && (
          <PhotosScreen onBack={() => navigate('home')} onContinue={() => navigate('audio')} />
        )}
        {route === 'audio' && (
          <AudioScreen onBack={() => navigate('photos')} onContinue={() => navigate('durations')} />
        )}
        {route === 'durations' && (
          <DurationsScreen onBack={() => navigate('audio')} onContinue={() => navigate('export')} />
        )}
        {route === 'export' && <ExportScreen onBack={() => navigate('durations')} />}
      </main>
      <Footer showHomeButton={route !== 'home'} onGoHome={() => navigate('home')} />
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
