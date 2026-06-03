const fs = require('fs');

const uiKeys = {
  "ui.photo_overlay": "Photo Overlay"
};

const langs = ['en', 'es', 'tr', 'hi', 'fr', 'bn', 'pt', 'de', 'ja', 'ar'];

for (const lang of langs) {
  const file = `src/locales/${lang}.json`;
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    Object.assign(data, uiKeys);
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  }
}

let i18nCode = fs.readFileSync('src/i18n.ts', 'utf8');
for (const lang of langs) {
  const jsonStr = JSON.stringify(uiKeys, null, 2).slice(1, -1);
  const regex = new RegExp(`(${lang}:\\s*{[\\s\\S]*?"ui\\.display_media":\\s*"[^"]*",?)`);
  i18nCode = i18nCode.replace(regex, `$1\n${jsonStr},`);
}
fs.writeFileSync('src/i18n.ts', i18nCode);
console.log('Done');
