import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { setLanguage, t, translations, type Language } from './i18n';

const srcDir = fileURLToPath(new URL('.', import.meta.url));
const localesDir = path.join(srcDir, 'locales');

const english = translations.en;
const otherLanguages = (Object.keys(translations) as Language[]).filter((language) => language !== 'en');

/** Runs `collect` for each non-English language and keeps only the languages it found something for. */
const findingsByLanguage = (collect: (language: Language) => string[]) =>
  Object.fromEntries(
    otherLanguages.map((language) => [language, collect(language)]).filter(([, keys]) => keys.length > 0),
  );

const placeholdersOf = (text: string) => (text.match(/\{[A-Za-z0-9_]+\}/g) ?? []).sort();

/** A phrase long enough that leaving it identical to English means it was not translated. */
const isPhrase = (text: string) =>
  text.split(/\s+/).filter((word) => /^[(]?\p{L}{2,}[).,!?:]?$/u.test(word)).length >= 3;

const sourceFilesUnder = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFilesUnder(entryPath);
    const isUiSource = /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) && entry.name !== 'i18n.ts';
    return isUiSource ? [entryPath] : [];
  });

const keysRequestedByTheUi = () => {
  const source = sourceFilesUnder(srcDir).map((file) => fs.readFileSync(file, 'utf8')).join('\n');
  const requests = source.matchAll(/\b(?:t|tIssue)\(\s*["']([^"']+)["']/g);
  return [...new Set([...requests].map((request) => request[1]))].sort();
};

describe('translations the app loads', () => {
  it('has an English text for every key the UI asks for', () => {
    const keysWithoutEnglishText = keysRequestedByTheUi().filter((key) => !(key in english));

    expect(keysWithoutEnglishText).toEqual([]);
  });

  it('defines every English key in every other language', () => {
    const missingKeys = findingsByLanguage((language) =>
      Object.keys(english).filter((key) => !(key in translations[language])),
    );

    expect(missingKeys).toEqual({});
  });

  it('defines no key in another language that English lacks', () => {
    const strayKeys = findingsByLanguage((language) =>
      Object.keys(translations[language]).filter((key) => !(key in english)),
    );

    expect(strayKeys).toEqual({});
  });

  it('gives every key a non-empty text in every language', () => {
    const emptyTexts = findingsByLanguage((language) =>
      Object.keys(translations[language]).filter((key) => translations[language][key].trim() === ''),
    );

    expect(emptyTexts).toEqual({});
  });

  it('keeps the placeholders of the English text in every translation', () => {
    const placeholderMismatches = findingsByLanguage((language) =>
      Object.keys(translations[language]).filter(
        (key) =>
          key in english &&
          placeholdersOf(translations[language][key]).join() !== placeholdersOf(english[key]).join(),
      ),
    );

    expect(placeholderMismatches).toEqual({});
  });

  it('translates every English phrase instead of repeating it', () => {
    const untranslatedPhrases = findingsByLanguage((language) =>
      Object.keys(english).filter((key) => isPhrase(english[key]) && translations[language][key] === english[key]),
    );

    expect(untranslatedPhrases).toEqual({});
  });
});

describe('locale JSON files', () => {
  // scripts/test-locales.js checks these files, but the app loads i18n.ts.
  it('hold the same texts as the dictionary the app loads', () => {
    const localeFiles = Object.fromEntries(
      (Object.keys(translations) as Language[]).map((language) => [
        language,
        JSON.parse(fs.readFileSync(path.join(localesDir, `${language}.json`), 'utf8')),
      ]),
    );

    expect(localeFiles).toEqual(translations);
  });
});

describe('t', () => {
  afterEach(() => setLanguage('en'));

  it('returns the text of the active language', () => {
    setLanguage('es');

    expect(t('welcome.open')).toBe(translations.es['welcome.open']);
  });

  it('falls back to the English text when the active language lacks the key', () => {
    const spanishText = translations.es['welcome.open'];
    delete translations.es['welcome.open'];
    onTestFinished(() => {
      translations.es['welcome.open'] = spanishText;
    });
    setLanguage('es');

    expect(t('welcome.open')).toBe(english['welcome.open']);
  });

  it('returns the key itself when no language defines it', () => {
    expect(t('no.such.key')).toBe('no.such.key');
  });

  it('replaces a named placeholder with the supplied value', () => {
    const languageCode = 'es-MX';

    const text = t('issue.missing_act_media', { lang: languageCode });

    expect(text).toContain(languageCode);
    expect(text).not.toContain('{lang}');
  });
});
