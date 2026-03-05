
import { commonTranslations } from './translations/common';
import { excelTranslations } from './translations/excel';

export const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' }
];

const mergeTranslations = () => {
  const merged: Record<string, any> = {};
  const allSources = [
    commonTranslations, 
    excelTranslations
  ];
  
  languages.forEach(lang => {
    merged[lang.code] = {};
    allSources.forEach(source => {
      if (source[lang.code]) {
        merged[lang.code] = { ...merged[lang.code], ...source[lang.code] };
      } else if (source['en']) {
        // Fallback to English if translation is missing
        merged[lang.code] = { ...merged[lang.code], ...source['en'] };
      }
    });
  });
  
  return merged;
};

export const translations = mergeTranslations();
