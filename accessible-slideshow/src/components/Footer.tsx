import { useI18n } from '../i18n/I18nProvider';

interface Props {
  /** Hidden on the Home screen itself, since going "home" from home would do nothing. */
  showHomeButton: boolean;
  onGoHome: () => void;
}

/**
 * Persistent footer on every screen: a second, closer way back to Home for anyone who has
 * scrolled down a long screen (e.g. the photo or audio list), plus the brand name again.
 */
export function Footer({ showHomeButton, onGoHome }: Props) {
  const { t } = useI18n();
  return (
    <footer className="app-footer">
      {showHomeButton && (
        <button type="button" className="button button-secondary button-compact" onClick={onGoHome}>
          {t('goHome')}
        </button>
      )}
      <p className="footer-brand">{t('appName')}</p>
    </footer>
  );
}
