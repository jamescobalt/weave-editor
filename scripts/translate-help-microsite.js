import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY is not defined in the environment. Please set GEMINI_API_KEY.");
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

const sourceDir = 'help';

function cleanMarkdown(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith('```markdown')) {
    cleaned = cleaned.substring(11);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

async function translateText(langName, langCode, fileName, originalText, attempt = 1) {
  let prompt = '';
  if (fileName === 'schemas.md') {
    prompt = `You are an expert technical translator. Translate Weave's technical JSON schema document to ${langName} (${langCode}).
Translate only the human descriptions, page headings, introductory paragraphs, table column descriptions, and titles.
IMPORTANT: Do NOT translate JSON property keys, schema parameter names (like \`projectName\`, \`description\`, \`id\`, \`projectTimezone\`, etc.), type names (like \`string\`, \`number\`, \`boolean\`, \`uuid\`, \`Act[]\`, etc.), or code block contents. Keep technical variables and code blocks EXACTLY identical to the original English.
Make sure the frontmatter at the top of the file (between the '---' bounds) has its 'layout: layout.njk' preserved intact, but translate the 'title' value to ${langName}.
Only output the translated markdown file without any commentary.`;
  } else if (fileName === 'release-notes.md') {
    prompt = `You are an expert translator. Translate Weave's recent release notes list to ${langName} (${langCode}).
Translate all headings, bullet points, titles, and descriptions professionally.
Make sure the frontmatter at the top of the file (between the '---' bounds) has its 'layout: layout.njk' preserved intact, but translate the 'title' value to ${langName}.
Only output the translated markdown file without any commentary.`;
  } else {
    prompt = `You are an expert translator. Translate Weave's Help page (\`${fileName}\`) to ${langName} (${langCode}) with native accuracy.
Make sure the frontmatter at the top of the file (between the '---' bounds) has its 'layout: layout.njk' preserved intact, but translate the 'title' value to ${langName}.
Only output the translated markdown file without any commentary.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: `${prompt}\n\n[ORIGINAL ENGLISH TEXT TO TRANSLATE BEGINS HERE]\n\n${originalText}`,
      config: {
        temperature: 0.1
      }
    });

    return cleanMarkdown(response.text || '');
  } catch (err) {
    if (attempt < 5 && (err.status === 429 || err.status === 503 || (err.message && (err.message.includes('429') || err.message.includes('503') || err.message.includes('quota') || err.message.includes('demand') || err.message.includes('unavailable'))))) {
      const waitTime = 12000 * attempt;
      console.warn(`⚠️ API Overload/Limits on attempt ${attempt} for ${langName}/${fileName}. Retrying in ${waitTime / 1000} seconds...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      return translateText(langName, langCode, fileName, originalText, attempt + 1);
    }
    console.error(`Failed to translate ${fileName} for ${langName}:`, err);
    throw err;
  }
}

async function run() {
  console.log("Starting Weave Help Microsite document translation reconstruction...");

  const indexEn = fs.readFileSync(path.join(sourceDir, 'index.md'), 'utf-8');
  const howToEn = fs.readFileSync(path.join(sourceDir, 'how-to-use.md'), 'utf-8');
  const schemasEn = fs.readFileSync(path.join(sourceDir, 'schemas.md'), 'utf-8');
  const releaseNotesEn = fs.readFileSync(path.join(sourceDir, 'release-notes.md'), 'utf-8');

  // Split release-notes.md to translate only active version listings to prevent timeout
  const splitText = '### Version 1.200.0';
  const splitIndex = releaseNotesEn.indexOf(splitText);
  let notesToTranslate = releaseNotesEn;
  let notesRemainder = '';
  if (splitIndex !== -1) {
    notesToTranslate = releaseNotesEn.substring(0, splitIndex);
    notesRemainder = releaseNotesEn.substring(splitIndex);
  }

  const targetCode = process.argv[2]; // e.g. "ar", "es", "tr", "hi", "fr", "bn", "pt", "de", "ja"
  const targetFile = process.argv[3]; // e.g. "index.md", "how-to-use.md", "schemas.md", "release-notes.md"

  for (const [code, name] of Object.entries(languages)) {
    if (targetCode && targetCode !== code) {
      continue;
    }
    const targetDir = path.join(sourceDir, code);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    console.log(`\n--- Processing target language: ${name} (${code}) ---`);

    // 1. index.md
    if (!targetFile || targetFile === 'index.md') {
      const indexPath = path.join(targetDir, 'index.md');
      if (!fs.existsSync(indexPath)) {
        console.log(`- Translating index.md for ${name}...`);
        try {
          const result = await translateText(name, code, 'index.md', indexEn);
          fs.writeFileSync(indexPath, result, 'utf-8');
          console.log(`  ✅ Wrote index.md`);
        } catch (e) {
          console.error(`  ❌ Failed index.md:`, e.message);
        }
        await new Promise(resolve => setTimeout(resolve, 3000));
      } else {
        console.log(`- index.md already exists for ${name}. Skipping.`);
      }
    }

    // 2. how-to-use.md
    if (!targetFile || targetFile === 'how-to-use.md') {
      const howToPath = path.join(targetDir, 'how-to-use.md');
      if (!fs.existsSync(howToPath)) {
        console.log(`- Translating how-to-use.md for ${name}...`);
        try {
          const result = await translateText(name, code, 'how-to-use.md', howToEn);
          fs.writeFileSync(howToPath, result, 'utf-8');
          console.log(`  ✅ Wrote how-to-use.md`);
        } catch (e) {
          console.error(`  ❌ Failed how-to-use.md:`, e.message);
        }
        await new Promise(resolve => setTimeout(resolve, 3000));
      } else {
        console.log(`- how-to-use.md already exists for ${name}. Skipping.`);
      }
    }

    // 3. schemas.md
    if (!targetFile || targetFile === 'schemas.md') {
      const schemasPath = path.join(targetDir, 'schemas.md');
      if (!fs.existsSync(schemasPath)) {
        console.log(`- Translating schemas.md for ${name}...`);
        try {
          const result = await translateText(name, code, 'schemas.md', schemasEn);
          fs.writeFileSync(schemasPath, result, 'utf-8');
          console.log(`  ✅ Wrote schemas.md`);
        } catch (e) {
          console.error(`  ❌ Failed schemas.md:`, e.message);
        }
        await new Promise(resolve => setTimeout(resolve, 3500));
      } else {
        console.log(`- schemas.md already exists for ${name}. Skipping.`);
      }
    }

    // 4. release-notes.md
    if (!targetFile || targetFile === 'release-notes.md') {
      const releasePath = path.join(targetDir, 'release-notes.md');
      if (!fs.existsSync(releasePath)) {
        console.log(`- Translating active release-notes.md for ${name}...`);
        try {
          const resultTop = await translateText(name, code, 'release-notes.md', notesToTranslate);
          const finalVersionNotes = resultTop + '\n\n' + notesRemainder;
          fs.writeFileSync(releasePath, finalVersionNotes, 'utf-8');
          console.log(`  ✅ Wrote release-notes.md`);
        } catch (e) {
          console.error(`  ❌ Failed release-notes.md:`, e.message);
        }
        await new Promise(resolve => setTimeout(resolve, 3500));
      } else {
        console.log(`- release-notes.md already exists for ${name}. Skipping.`);
      }
    }
  }

  console.log("\n🎉 Micro-site translation process completed for Weave Help Documentation!");
}

run().catch(console.error);
