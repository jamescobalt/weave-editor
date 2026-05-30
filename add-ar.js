import fs from 'fs';

let enJson = fs.readFileSync('src/locales/en.json', 'utf8');
let arObj = JSON.parse(enJson);
arObj["ui.arabic"] = "العربية";

fs.writeFileSync('src/locales/ar.json', JSON.stringify(arObj, null, 2));

let i18n = fs.readFileSync('src/i18n.ts', 'utf8');
i18n = i18n.replace(
  /export type Language = 'en' \| 'es' \| 'tr' \| 'hi' \| 'fr' \| 'bn' \| 'pt' \| 'de' \| 'ja';/,
  "export type Language = 'en' | 'es' | 'tr' | 'hi' | 'fr' | 'bn' | 'pt' | 'de' | 'ja' | 'ar';"
);

// We need to inject the `ar` translations into `const translations:`
// Just import from ar.json or stringify it directly
const arStringified = JSON.stringify(arObj, null, 2);

i18n = i18n.replace(
  /ja: \{[\s\S]*?\n\}/,
  (match) => match + ",\n  ar: " + arStringified
);

fs.writeFileSync('src/i18n.ts', i18n);
console.log("Arabic language added");
