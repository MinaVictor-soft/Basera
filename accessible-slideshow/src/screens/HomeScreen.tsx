import { UpdateNotice } from '../components/UpdateNotice';
import { useAnnouncer } from '../a11y/Announcer';
import { useI18n } from '../i18n/I18nProvider';
import { FMT } from '../i18n/strings';
import { useProject } from '../project/ProjectProvider';
import type { InstallPromptStatus } from '../pwa/useInstallPrompt';
import type { PwaStatus } from '../pwa/usePwaStatus';

interface Props {
  onCreate: () => void;
  onOpenProject: (id: string) => void;
  pwa: PwaStatus;
  install: InstallPromptStatus;
}

export function HomeScreen({ onCreate, onOpenProject, pwa, install }: Props) {
  const { t, lang } = useI18n();
  const fmt = FMT[lang];
  const { projects } = useProject();
  const { announce } = useAnnouncer();

  const handleInstallClick = async () => {
    const outcome = await install.promptInstall();
    if (outcome === 'accepted') announce(t('installAccepted'));
    else if (outcome === 'dismissed') announce(t('installDismissed'));
  };

  return (
    <>
      <h1 tabIndex={-1} data-screen-heading>
        {t('appName')}
      </h1>
      <p className="lead">{t('homeLead')}</p>

      <button type="button" className="button button-primary" onClick={onCreate}>
        {t('createSlideshow')}
      </button>

      <section aria-labelledby="projects-title">
        <h2 id="projects-title">{t('yourSlideshows')}</h2>
        {projects.length === 0 ? (
          <p>{t('noSlideshows')}</p>
        ) : (
          <ol className="photo-list" role="list">
            {projects.map((p) => {
              const dateText = fmt.projectDate(p.createdAt);
              return (
                <li key={p.id} className="photo-item">
                  <div className="photo-text">
                    <span className="photo-position">{dateText}</span>
                    <bdi className="photo-name">{fmt.projectSummary(p.photoCount)}</bdi>
                  </div>
                  <button
                    type="button"
                    className="button button-secondary button-compact"
                    aria-label={fmt.continueProjectLabel(dateText)}
                    onClick={() => onOpenProject(p.id)}
                  >
                    {t('continueSlideshow')}
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section aria-labelledby="privacy-title">
        <h2 id="privacy-title">{t('privacyTitle')}</h2>
        <p>{t('privacy1')}</p>
        <p>{t('privacy2')}</p>
      </section>

      <section aria-labelledby="install-title">
        <h2 id="install-title">{t('installTitle')}</h2>
        {install.isInstalled ? (
          <p>{t('alreadyInstalled')}</p>
        ) : (
          <>
            {install.canInstall && (
              <button type="button" className="button button-secondary" onClick={handleInstallClick}>
                {t('installNowButton')}
              </button>
            )}
            <details>
              <summary>{t('androidSummary')}</summary>
              <p>{t('androidBody')}</p>
            </details>
            <details>
              <summary>{t('iosSummary')}</summary>
              <p>{t('iosBody')}</p>
            </details>
          </>
        )}
        <p>{pwa.offlineReady ? t('offlineReady') : t('offlineNotYet')}</p>
      </section>

      {pwa.needRefresh && <UpdateNotice onUpdate={pwa.applyUpdate} />}
    </>
  );
}
