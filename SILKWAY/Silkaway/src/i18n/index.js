import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { storage } from '../lib/storage';
import en from '../localization/en.json';
import ru from '../localization/ru.json';
import uz from '../localization/uz.json';
import zh from '../localization/zh.json';

const KEY = 'silkway_lang';
const resources = Object.fromEntries(Object.entries({ uz, ru, en, zh }).map(([code, translation]) => [code, { translation }]));

i18n.use(initReactI18next).init({
  resources,
  lng: 'uz',
  fallbackLng: 'uz',
  interpolation: { escapeValue: false },
});

/** Tanlangan til, bo'lmasa telefon tili (qo'llab-quvvatlansa) */
export const loadLanguage = async () => {
  const device = getLocales()[0]?.languageCode;
  const saved = await storage.get(KEY).catch(() => null);
  await i18n.changeLanguage(saved || (resources[device] ? device : 'uz'));
};

export const changeLanguage = (code) => {
  storage.set(KEY, code).catch(() => {});
  return i18n.changeLanguage(code);
};

export default i18n;
