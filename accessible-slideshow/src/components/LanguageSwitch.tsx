import { useAnnouncer } from '../a11y/Announcer';
import { useI18n } from '../i18n/I18nProvider';
import { LANG_NAME, STRINGS } from '../i18n/strings';
import type { Lang } from '../i18n/strings';

/**
 * One button that offers the other language, written in that language
 * (the `lang` attribute makes the screen reader pronounce it correctly).
 * Focus stays on the button; the change is confirmed in the NEW language.
 */
export function LanguageSwitch() {
  const { lang, setLang } = useI18n();
  const { announce } = useAnnouncer();
  const other: Lang = lang === 'ar' ? 'en' : 'ar';

  return (
    <button
      type="button"
      className="button button-secondary lang-switch"
      lang={other}
      onClick={() => {
        setLang(other);
        announce(STRINGS[other].announceLangChanged);
      }}
    >
      {LANG_NAME[other]}
    </button>
  );
}
