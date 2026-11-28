import { useI18n } from '../i18n/I18nProvider';

export function SkipLink() {
  const { t } = useI18n();
  return (
    <a
      className="skip-link"
      href="#main"
      onClick={(e) => {
        // Hash links would fight with the hash router, so move focus directly.
        e.preventDefault();
        document.getElementById('main')?.focus();
      }}
    >
      {t('skipToMain')}
    </a>
  );
}
