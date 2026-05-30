import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY is not defined in the environment.");
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const i18nCode = fs.readFileSync('src/i18n.ts', 'utf-8');

const enMatch = i18nCode.match(/en: \{([\s\S]*?)\},\s*es: \{/);
if (!enMatch) {
  console.error("Failed to match 'en' translations block.");
  process.exit(1);
}

const enStr = "{" + enMatch[1] + "}";
let jsonEn: Record<string, string> = {};
try {
  const cleanEnStr = enStr.replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']');
  jsonEn = JSON.parse(cleanEnStr);
} catch (e) {
  jsonEn = new Function(`return ${enStr}`)();
}

const esMatch = i18nCode.match(/es: \{([\s\S]*?)\},\s*tr: \{/);
const trMatch = i18nCode.match(/tr: \{([\s\S]*?)\}\s*\n\s*\};/);

let jsonEs: Record<string, string> = {};
let jsonTr: Record<string, string> = {};

if (esMatch) {
  try {
    jsonEs = new Function(`return {${esMatch[1]}}`)();
  } catch (e) {
    console.error("Failed to parse ES dictionary", e);
  }
}
if (trMatch) {
  try {
    jsonTr = new Function(`return {${trMatch[1]}}`)();
  } catch (e) {
    console.error("Failed to parse TR dictionary", e);
  }
}

// Find untranslated keys (where they either don't exist in es/tr or match en exactly but shouldn't)
const uiTranslateKeys = Object.keys(jsonEn).filter(k => {
  if (!k.startsWith('ui.')) return false;
  const valEn = jsonEn[k];
  // check if missing or literally equals the English default key (but not abbreviations/punctuations)
  const missingInEs = !jsonEs[k] || (jsonEs[k] === valEn && valEn.length > 5 && !valEn.includes(':'));
  const missingInTr = !jsonTr[k] || (jsonTr[k] === valEn && valEn.length > 5 && !valEn.includes(':'));
  return missingInEs || missingInTr;
});

console.log(`Remaining keys needing translation: ${uiTranslateKeys.length}`);

if (uiTranslateKeys.length === 0) {
  console.log("All keys translated!");
  process.exit(0);
}

// Batch exactly 40 keys to be extremely fast & fit performance limits
const batchKeys = uiTranslateKeys.slice(0, 40);
console.log(`Translating next batch of ${batchKeys.length} keys...`);

async function run() {
  const sourcePayload: Record<string, string> = {};
  batchKeys.forEach(k => {
    sourcePayload[k] = jsonEn[k];
  });

  const prompt = `Translate the following English localization strings to Spanish ("es") and Turkish ("tr"):
${JSON.stringify(sourcePayload, null, 2)}

Provide output as a single valid JSON object mirroring this shape:
{
  "es": { "ui.key": "Spanish translation", ... },
  "tr": { "ui.key": "Turkish translation", ... }
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json'
    }
  });

  const resText = response.text;
  if (!resText) {
    throw new Error("Empty response from Gemini");
  }

  const result = JSON.parse(resText) as { es: Record<string, string>; tr: Record<string, string> };

  if (result.es) {
    Object.entries(result.es).forEach(([k, v]) => {
      jsonEs[k] = v;
    });
  }
  if (result.tr) {
    Object.entries(result.tr).forEach(([k, v]) => {
      jsonTr[k] = v;
    });
  }

  // Rewrite I18n
  const newContent = `import { useState, useEffect } from 'react';

type Language = 'en' | 'es' | 'tr';

const translations: Record<Language, Record<string, string>> = {
  en: ${JSON.stringify(jsonEn, null, 2)},
  es: ${JSON.stringify(jsonEs, null, 2)},
  tr: ${JSON.stringify(jsonTr, null, 2)}
};

let currentLang: Language = (localStorage.getItem('weave_app_lang') as Language) || 'en';

const listeners = new Set<() => void>();

export const setLanguage = (lang: Language) => {
  currentLang = lang;
  localStorage.setItem('weave_app_lang', lang);
  listeners.forEach(l => l());
};

export const getLanguage = () => currentLang;

export const t = (key: string): string => {
  return translations[currentLang]?.[key] || translations['en']?.[key] || key;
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

  const t = (key: string): string => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  };

  return { t, lang, setLanguage };
};
`;

  fs.writeFileSync('src/i18n.ts', newContent);
  console.log(`Successfully completed batch translation!`);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
