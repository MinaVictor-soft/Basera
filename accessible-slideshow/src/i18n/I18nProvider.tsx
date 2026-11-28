import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { DEFAULT_LANG, DIRECTION, STRINGS } from './strings';
import type { Lang, StringKey } from './strings';

const STORAGE_KEY = 'ssm.lang';

interface I18nApi {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  t: (key: StringKey) => string;
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18nApi | null>(null);

/** Arabic unless the person has chosen otherwise. Browser language is deliberately ignored. */
function readInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    /* storage can be blocked (private mode); fall through to the default */
  }
  return DEFAULT_LANG;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang);

  // lang + dir on <html> make screen readers choose the right voice and
  // make the whole layout (and swipe order) mirror correctly.
  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = DIRECTION[lang];
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* preference just won't persist */
    }
  }, []);

  const api = useMemo<I18nApi>(
    () => ({ lang, dir: DIRECTION[lang], t: (key) => STRINGS[lang][key], setLang }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={api}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nApi {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
