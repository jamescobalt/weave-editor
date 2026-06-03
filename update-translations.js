const fs = require('fs');

const uiKeys = {
  "ui.post_experience_feedback": "Post Experience Feedback",
  "ui.survey_location": "Survey Location",
  "ui.enable_video_feedback": "Enable Video Feedback",
  "ui.please_share_thoughts_video": "Please share your thoughts on your experience in a 20 second video.",
  "ui.please_share_thoughts": "Please share your thoughts!",
  "ui.survey_btn": "Survey",
  "ui.or": "or",
  "ui.video_testimonial_btn": "Video Testimonial"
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

// Update src/i18n.ts if necessary (actually, i18n.ts is generated from locales, or maybe vice-versa? Let's update i18n.ts just in case)
let i18nCode = fs.readFileSync('src/i18n.ts', 'utf8');
for (const lang of langs) {
  const jsonStr = JSON.stringify(uiKeys, null, 2).slice(1, -1); // remove outer {}
  // Find "ui.end_of_workflow" and insert after it, or just use string replace.
  const regex = new RegExp(`(${lang}:\\s*{[\\s\\S]*?"ui\\.end_of_workflow":\\s*"[^"]*",?)`);
  i18nCode = i18nCode.replace(regex, `$1\n${jsonStr},`);
}
fs.writeFileSync('src/i18n.ts', i18nCode);
console.log('Done');
