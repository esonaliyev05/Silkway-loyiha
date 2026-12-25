import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { languageService } from '../services/shopService';

const SHORT = { uz: "O'z", zh: '中文' };

// Server javob berguncha (yoki ishlamasa) sayt matnlari tayyor bo'lgan tillar
const BUILT_IN = [
  { code: 'uz', name: "O'zbekcha", flag: '🇺🇿' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
];

/** Tillar ro'yxati backenddan keladi. Admin qo'shgan tilda sayt matni bo'lmasa, o'zbekchasi chiqadi */
export const useLanguages = () => {
  const { i18n } = useTranslation();
  const { data } = useQuery({ queryKey: ['languages'], queryFn: languageService.getAll });

  const languages = (data ?? BUILT_IN).map((l) => ({ ...l, short: SHORT[l.code] ?? l.code.toUpperCase() }));
  const activeLang = (i18n.language || 'uz').split('-')[0];
  const isAvailable = !data || data.some((l) => l.code === activeLang);

  // Tanlangan tilni admin o'chirgan bo'lsa, asosiy tilga qaytiladi
  useEffect(() => {
    if (!isAvailable) i18n.changeLanguage('uz');
  }, [isAvailable, i18n]);

  return {
    languages,
    activeLang,
    current: languages.find((l) => l.code === activeLang) ?? languages[0],
    changeLanguage: (code) => i18n.changeLanguage(code),
  };
};
