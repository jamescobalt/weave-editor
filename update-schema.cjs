const fs = require('fs');

const uiKeys = [
  "ui.photo_overlay"
];

const file = 'src/locales/schema.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
for (const key of uiKeys) {
  if (!data.includes(key)) {
    data.push(key);
  }
}
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('Schema updated');
