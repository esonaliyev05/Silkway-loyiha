import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import uz from '../localization/uz.json';
import ru from '../localization/ru.json';
import en from '../localization/en.json';
import zh from '../localization/zh.json';

const resources = {
  uz: { translation: uz },
  ru: { translation: ru },
  en: { translation: en },
  zh: { translation: zh },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'uz',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'silkway_lang',
    },
  });

export default i18n;
