import { useI18n } from '../i18n/I18nProvider';

interface Props {
  onUpdate: () => void;
}

/** Shown only when a new version is waiting. Never reloads automatically. */
export function UpdateNotice({ onUpdate }: Props) {
  const { t } = useI18n();
  return (
    <section className="notice" aria-labelledby="update-title">
      <h2 id="update-title">{t('updateTitle')}</h2>
      <p>{t('updateBody')}</p>
      <button type="button" className="button button-secondary" onClick={onUpdate}>
        {t('updateButton')}
      </button>
    </section>
  );
}
