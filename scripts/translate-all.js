import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const enPath = 'src/locales/en.json';
const localesDir = 'src/locales';
const languages = {
  ar: 'Arabic',
  bn: 'Bengali',
  de: 'German',
  es: 'Spanish',
  fr: 'French',
  hi: 'Hindi',
  ja: 'Japanese',
  pt: 'Portuguese',
  tr: 'Turkish'
};

async function translateKeys(langName, langCode, dictionary, attempt = 1) {
  const prompt = `You are an expert translator. Given the following JSON of English keys and values, translate ALL the values to ${langName} (${langCode}).
Keep the keys EXACTLY the same.
Ensure the tone is appropriate for a professional interactive audio/vocal engine builder application (Weave Engine).
If a value has parameters like {lang} or {current} or similar, preserve these exact placeholders (e.g. {lang}) inside the translation.
If a value is a standard technical abbreviation or acronym (like MIDI, CC File, ISO 100, F/2.8, WAV, MS, OK, Ctrl+p) feel free to preserve it if that is standard in ${langName}.
Return only a valid JSON object containing all the provided keys and their translated values. Do not write any explanatory text.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: [
        { text: prompt },
        { text: JSON.stringify(dictionary) }
      ],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1
      }
    });

    const text = response.text || '';
    return JSON.parse(text);
  } catch (err) {
    if (attempt < 4 && (err.status === 429 || (err.message && err.message.includes('429')) || (err.message && err.message.includes('quota')))) {
      const waitTime = 15000 * attempt;
      console.warn(`⚠️ Rate limited (429) on attempt ${attempt} for ${langName}. Retrying in ${waitTime / 1000} seconds...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      return translateKeys(langName, langCode, dictionary, attempt + 1);
    }
    console.error(`Failed to translate for ${langName}:`, err);
    throw err;
  }
}

async function run() {
  const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));
  const argCode = process.argv[2]; // e.g. "ar", "bn", etc.

  for (const [code, name] of Object.entries(languages)) {
    if (argCode && argCode !== code) {
      continue;
    }
    const langPath = path.join(localesDir, `${code}.json`);
    let langData = {};
    if (fs.existsSync(langPath)) {
      langData = JSON.parse(fs.readFileSync(langPath, 'utf8'));
    }

    // Identify keys that either do not exist or are identical to English
    const dictionaryToTranslate = {};
    for (const key of Object.keys(enData)) {
      if (!langData[key] || langData[key] === enData[key]) {
        dictionaryToTranslate[key] = enData[key];
      }
    }

    if (Object.keys(dictionaryToTranslate).length === 0) {
      console.log(`- ${name} (${code}) is already 100% translated`);
      continue;
    }

    console.log(`- Translating ${Object.keys(dictionaryToTranslate).length} keys for ${name} (${code})...`);

    try {
      const translatedData = await translateKeys(name, code, dictionaryToTranslate);
      const updatedLangData = { ...langData, ...translatedData };

      // Ensure all keys are present
      for (const key of Object.keys(enData)) {
        if (!updatedLangData[key]) {
          updatedLangData[key] = enData[key];
        }
      }

      fs.writeFileSync(langPath, JSON.stringify(updatedLangData, null, 2));
      console.log(`✅ Successfully updated ${code}.json`);

      // Sleep safely to protect rate limits before the next language
      console.log('Sleeping 6 seconds...');
      await new Promise(resolve => setTimeout(resolve, 6000));
    } catch (error) {
      console.error(`❌ Failed to update ${name} (${code}):`, error);
    }
  }

  console.log('Building schema.json...');
  const keys = Object.keys(enData);
  fs.writeFileSync('src/locales/schema.json', JSON.stringify(keys, null, 2));

  console.log('Rebuilding src/i18n.ts...');
  const validLangs = ['en', 'es', 'tr', 'hi', 'fr', 'bn', 'pt', 'de', 'ja', 'ar'];
  let header = `import { useState, useEffect } from 'react';

export type Language = 'en' | 'es' | 'tr' | 'hi' | 'fr' | 'bn' | 'pt' | 'de' | 'ja' | 'ar';

const translations: Record<Language, Record<string, string>> = {
`;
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
  console.log('✅ Rebuilt i18n.ts successfully.');
}

run().catch(console.error);
