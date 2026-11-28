import { Logo } from './Logo';
import { LanguageSwitch } from './LanguageSwitch';
import { useI18n } from '../i18n/I18nProvider';

interface Props {
  /** Hidden on the Home screen itself, since going "home" from home would do nothing. */
  showHomeButton: boolean;
  onGoHome: () => void;
}

/**
 * Persistent header on every screen: brand (logo + name, not a link - a separate, clearly
 * labelled button is used for navigation so its purpose is never ambiguous to screen readers),
 * a direct way back to Home, and the language switch.
 */
export function Header({ showHomeButton, onGoHome }: Props) {
  const { t } = useI18n();
  return (
    <header className="top-bar">
      <div className="brand">
        <Logo className="brand-logo" />
        <span className="brand-name">{t('appName')}</span>
      </div>
      <div className="top-bar-actions">
        {showHomeButton && (
          <button type="button" className="button button-secondary button-compact" onClick={onGoHome}>
            {t('goHome')}
          </button>
        )}
        <LanguageSwitch />
      </div>
    </header>
  );
}
