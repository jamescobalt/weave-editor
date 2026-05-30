import fs from 'fs';

const i18nCode = fs.readFileSync('src/i18n.ts', 'utf-8');

const enMatch = i18nCode.match(/en: \{([\s\S]*?)\},\s*es: \{/);
if (!enMatch) {
  console.error("Failed to match 'en'");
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
    console.error("Failed to parse ES", e);
  }
}
if (trMatch) {
  try {
    jsonTr = new Function(`return {${trMatch[1]}}`)();
  } catch (e) {
    console.error("Failed to parse TR", e);
  }
}

const uiTranslateKeys = Object.keys(jsonEn).filter(k => {
  if (!k.startsWith('ui.')) return false;
  const valEn = jsonEn[k];
  const missingInEs = !jsonEs[k] || (jsonEs[k] === valEn && valEn.length > 5 && !valEn.includes(':'));
  const missingInTr = !jsonTr[k] || (jsonTr[k] === valEn && valEn.length > 5 && !valEn.includes(':'));
  return missingInEs || missingInTr;
});

const output: Record<string, string> = {};
uiTranslateKeys.forEach(k => {
  output[k] = jsonEn[k];
});

fs.writeFileSync('tmp_remaining.json', JSON.stringify(output, null, 2));
console.log(`Wrote ${uiTranslateKeys.length} remaining keys to tmp_remaining.json`);
