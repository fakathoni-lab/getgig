import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import id_landing from './locales/id/landing.json';
import en_landing from './locales/en/landing.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      id: { landing: id_landing },
      en: { landing: en_landing },
    },
    lng: localStorage.getItem('giggo_language') || 'id',
    fallbackLng: 'id',
    defaultNS: 'landing',
    ns: ['landing'],
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'giggo_language',
    },
  });

export default i18n;
