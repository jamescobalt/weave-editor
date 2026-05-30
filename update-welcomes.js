import fs from 'fs';
import path from 'path';

const updates = {
  fr: {
    "welcome.restore": "Restaurer",
    "welcome.restore.desc": "Restaurer la sauvegarde automatique",
    "welcome.desc": "Concevez et prévisualisez des expériences sonores complexes pour les applications sur le moteur Weave."
  },
  de: {
    "welcome.restore": "Wiederherstellen",
    "welcome.restore.desc": "Automatisch gespeicherten Entwurf wiederherstellen",
    "welcome.desc": "Entwerfen Sie komplexe Klangerlebnisse für Anwendungen auf der Weave-Engine und zeigen Sie diese in der Vorschau an."
  },
  ja: {
    "welcome.restore": "復元",
    "welcome.restore.desc": "自動保存されたデータを復元",
    "welcome.desc": "Weaveエンジン上のアプリ向けに、複雑な音響体験を設計およびプレビューします。"
  },
  pt: {
    "welcome.restore": "Restaurar",
    "welcome.restore.desc": "Restaurar salvamento automático",
    "welcome.desc": "Projete e pré-visualize experiências sonoras complexas para aplicativos no motor Weave."
  },
  bn: {
    "welcome.restore": "পুনরুদ্ধার করুন",
    "welcome.restore.desc": "স্বয়ংক্রিয়ভাবে সংরক্ষিত ডাটা পুনরুদ্ধার করুন",
    "welcome.desc": "Weave ইঞ্জিনে অ্যাপ্লিকেশনের জন্য জটিল শব্দ অভিজ্ঞতা ডিজাইন এবং প্রিভিউ করুন।"
  },
  ar: {
    "welcome.restore": "استعادة",
    "welcome.restore.desc": "استعادة المسودة المحفوظة تلقائيًا",
    "welcome.desc": "صمم وعاين تجارب صوتية معقدة للتطبيقات على محرك Weave."
  }
};

for (const [lang, translations] of Object.entries(updates)) {
  const filePath = path.join('src/locales', `${lang}.json`);
  if (fs.existsSync(filePath)) {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    for (const [key, value] of Object.entries(translations)) {
      data[key] = value;
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`Updated ${lang}.json`);
  }
}
