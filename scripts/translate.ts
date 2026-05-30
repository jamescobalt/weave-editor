import { GoogleGenAI, Type } from '@google/genai';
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

console.log(`Loaded ${Object.keys(jsonEn).length} English keys.`);

const uiKeys = Object.keys(jsonEn).filter(k => k.startsWith('ui.'));
console.log(`Found ${uiKeys.length} 'ui.' keys to translate.`);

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

// Larger batch size for less requests, e.g. 120 keys
const batchSize = 120;
const batches: string[][] = [];
for (let i = 0; i < uiKeys.length; i += batchSize) {
  batches.push(uiKeys.slice(i, i + batchSize));
}

console.log(`Split into ${batches.length} chunks. Launching concurrent translations...`);

async function translateBatch(batchKeys: string[], index: number) {
  console.log(`Starting chunk ${index + 1}...`);
  const sourcePayload: Record<string, string> = {};
  batchKeys.forEach(k => {
    sourcePayload[k] = jsonEn[k];
  });

  const prompt = `You are a master localizer for web applications. Translate Weave Editor's UI key-value pairs into authentic Spanish ("es") and Turkish ("tr"):
${JSON.stringify(sourcePayload, null, 2)}

Provide the translations as a single JSON object conforming exactly to this structure:
{
  "translations": {
    "es": { ... },
    "tr": { ... }
  }
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          translations: {
            type: Type.OBJECT,
            properties: {
              es: {
                type: Type.OBJECT,
                description: "Spanish translations mapped strictly to string values",
                additionalProperties: { type: Type.STRING }
              },
              tr: {
                type: Type.OBJECT,
                description: "Turkish translations mapped strictly to string values",
                additionalProperties: { type: Type.STRING }
              }
            },
            required: ['es', 'tr']
          }
        },
        required: ['translations']
      }
    }
  });

  const resText = response.text;
  if (!resText) {
    throw new Error(`Empty response returned for batch ${index + 1}`);
  }

  const parsed = JSON.parse(resText);
  console.log(`Chunk ${index + 1} completed successfully.`);
  return parsed.translations as { es: Record<string, string>; tr: Record<string, string> };
}

async function run() {
  const promises = batches.map((batch, idx) => translateBatch(batch, idx));
  const results = await Promise.all(promises);

  results.forEach(result => {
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
  });

  console.log("Rewriting src/i18n.ts with complete Spanish and Turkish localization sets...");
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
  console.log("Successfully wrote all Spanish and Turkish localizations to src/i18n.ts!");
}

run().catch(err => {
  console.error("Translation run failed:", err);
  process.exit(1);
});
