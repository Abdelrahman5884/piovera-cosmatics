import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentLang, setCurrentLangValue } from '../i18n/langState';
import { getTranslation, TRANSLATIONS } from '../i18n/translations';
import {
  localizeBundleObj,
  localizeCategoryObj,
  localizeFaqObj,
  localizeGovernorateName,
  localizeItemName,
  localizeProductObj,
  localizeReviewObj,
  localizeSizeText,
} from '../i18n/catalogTranslations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => getCurrentLang());

  const isAr = lang === 'ar';
  const isEn = lang === 'en';
  const isRtl = isAr;
  const dir = isRtl ? 'rtl' : 'ltr';

  useEffect(() => {
    setCurrentLangValue(lang);
    const root = document.documentElement;
    root.lang = lang;
    root.dir = isRtl ? 'rtl' : 'ltr';

    if (import.meta.env.VITE_APP_MODE === 'admin') {
      document.title = TRANSLATIONS[lang].meta.adminTitle;
    } else {
      document.title = TRANSLATIONS[lang].meta.storeTitle;
    }
  }, [lang, isRtl]);

  const setLang = useCallback((nextLang) => {
    const normalized = nextLang === 'en' ? 'en' : 'ar';
    setCurrentLangValue(normalized);
    setLangState(normalized);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'ar' ? 'en' : 'ar';
      setCurrentLangValue(next);
      return next;
    });
  }, []);

  const t = useCallback(
    (path) => getTranslation(lang, path),
    [lang]
  );

  const dict = TRANSLATIONS[lang] || TRANSLATIONS.ar;

  const localizeProduct = useCallback((p) => localizeProductObj(p, lang), [lang]);
  const localizeCategory = useCallback((c) => localizeCategoryObj(c, lang), [lang]);
  const localizeBundle = useCallback((b) => localizeBundleObj(b, lang), [lang]);
  const localizeReview = useCallback((r) => localizeReviewObj(r, lang), [lang]);
  const localizeFaq = useCallback((f) => localizeFaqObj(f, lang), [lang]);
  const localizeGovernorate = useCallback((g) => localizeGovernorateName(g, lang), [lang]);
  const localizeSize = useCallback((s) => localizeSizeText(s, lang), [lang]);
  const localizeItem = useCallback((name, id) => localizeItemName(name, lang, id), [lang]);

  const value = useMemo(
    () => ({
      lang,
      isAr,
      isEn,
      isRtl,
      dir,
      dict,
      t,
      setLang,
      toggleLang,
      localizeProduct,
      localizeCategory,
      localizeBundle,
      localizeReview,
      localizeFaq,
      localizeGovernorate,
      localizeSize,
      localizeItem,
    }),
    [
      lang,
      isAr,
      isEn,
      isRtl,
      dir,
      dict,
      t,
      setLang,
      toggleLang,
      localizeProduct,
      localizeCategory,
      localizeBundle,
      localizeReview,
      localizeFaq,
      localizeGovernorate,
      localizeSize,
      localizeItem,
    ]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
