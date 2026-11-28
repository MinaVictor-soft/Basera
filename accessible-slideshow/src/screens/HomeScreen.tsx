import { UpdateNotice } from '../components/UpdateNotice';
import { useI18n } from '../i18n/I18nProvider';
import { FMT } from '../i18n/strings';
import { useProject } from '../project/ProjectProvider';
import type { PwaStatus } from '../pwa/usePwaStatus';

interface Props {
  onCreate: () => void;
  pwa: PwaStatus;
}

export function HomeScreen({ onCreate, pwa }: Props) {
  const { t, lang } = useI18n();
  const { project } = useProject();
  return (
    <>
      <h1 tabIndex={-1} data-screen-heading>
        {t('appName')}
      </h1>
      <p className="lead">{t('homeLead')}</p>

      <button type="button" className="button button-primary" onClick={onCreate}>
        {project ? t('continueSlideshow') : t('createSlideshow')}
      </button>

      <section aria-labelledby="projects-title">
        <h2 id="projects-title">{t('yourSlideshows')}</h2>
        <p>{project ? FMT[lang].projectSummary(project.photos.length) : t('noSlideshows')}</p>
      </section>

      <section aria-labelledby="privacy-title">
        <h2 id="privacy-title">{t('privacyTitle')}</h2>
        <p>{t('privacy1')}</p>
        <p>{t('privacy2')}</p>
      </section>

      <section aria-labelledby="install-title">
        <h2 id="install-title">{t('installTitle')}</h2>
        <details>
          <summary>{t('androidSummary')}</summary>
          <p>{t('androidBody')}</p>
        </details>
        <details>
          <summary>{t('iosSummary')}</summary>
          <p>{t('iosBody')}</p>
        </details>
        <p>{pwa.offlineReady ? t('offlineReady') : t('offlineNotYet')}</p>
      </section>

      {pwa.needRefresh && <UpdateNotice onUpdate={pwa.applyUpdate} />}
    </>
  );
}
