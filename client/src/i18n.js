import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import kn from './locales/kn.json';
import hi from './locales/hi.json';

let savedLang = 'en';
try {
  const stored = localStorage.getItem('campuscare_lang');
  if (stored && ['en', 'kn', 'hi'].includes(stored)) {
    savedLang = stored;
  }
} catch {
  // Ignore storage restrictions
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    kn: { translation: kn },
    hi: { translation: hi }
  },
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

export function changeAppLanguage(lang) {
  const safe = ['en', 'kn', 'hi'].includes(lang) ? lang : 'en';
  i18n.changeLanguage(safe);
  try {
    localStorage.setItem('campuscare_lang', safe);
  } catch {
    // Ignore
  }
}

export default i18n;
