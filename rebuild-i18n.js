import fs from 'fs';
import path from 'path';

let header = `import { useState, useEffect } from 'react';

export type Language = 'en' | 'es' | 'tr' | 'hi' | 'fr' | 'bn' | 'pt' | 'de' | 'ja' | 'ar';

const translations: Record<Language, Record<string, string>> = {
`;

const localesDir = 'src/locales';
const validLangs = ['en', 'es', 'tr', 'hi', 'fr', 'bn', 'pt', 'de', 'ja', 'ar'];
let dics = [];

for (const lang of validLangs) {
    const file = lang + '.json';
    const content = fs.readFileSync(path.join(localesDir, file), 'utf8');
    dics.push(`  ${lang}: ${content}`);
}

let footer = `};
let currentLang: Language = 'en';
const listeners = new Set<() => void>();

export const setLanguage = (lang: Language) => {
  currentLang = lang;
  listeners.forEach(listener => listener());
};

export const getLanguage = () => currentLang;

export const t = (key: string, params?: Record<string, string | number>): string => {
  let translated = translations[currentLang]?.[key] || translations['en']?.[key] || key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      translated = translated.replace(\`{\${k}}\`, String(v));
    });
  }
  return translated;
};

export const useTranslation = () => {
  const [lang, setLang] = useState<Language>(currentLang);

  useEffect(() => {
    const listener = () => setLang(currentLang);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const t = (key: string, params?: Record<string, string | number>): string => {
    let translated = translations[lang]?.[key] || translations['en']?.[key] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        translated = translated.replace(\`{\${k}}\`, String(v));
      });
    }
    return translated;
  };

  return { t, lang, setLanguage };
};
`;

const fullStr = header + dics.join(',\n') + '\n' + footer;
fs.writeFileSync('src/i18n.ts', fullStr);
console.log('rebuilt i18n.ts');
