const LANG_STORAGE_KEY = 'piovera_lang_v1';

let currentLang = 'ar';

try {
  const saved = typeof window !== 'undefined' ? window.localStorage.getItem(LANG_STORAGE_KEY) : null;
  if (saved === 'en' || saved === 'ar') {
    currentLang = saved;
  }
} catch {
  // Ignore storage errors
}

export function getCurrentLang() {
  return currentLang;
}

export function setCurrentLangValue(lang) {
  currentLang = lang === 'en' ? 'en' : 'ar';
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    }
  } catch {
    // Ignore storage errors
  }
  return currentLang;
}
