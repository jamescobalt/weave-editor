import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const localesDir = path.join(rootDir, 'src', 'locales');
const schemaPath = path.join(localesDir, 'schema.json');

console.log('Testing language files against the reference schema...');

// 1. Load reference schema
if (!fs.existsSync(schemaPath)) {
  console.error(`Error: Reference schema does not exist at ${schemaPath}`);
  process.exit(1);
}

let expectedKeys;
try {
  expectedKeys = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
} catch (e) {
  console.error(`Error: Failed to parse reference schema JSON: ${e.message}`);
  process.exit(1);
}

if (!Array.isArray(expectedKeys)) {
  console.error('Error: Reference schema in schema.json must be an Array of strings');
  process.exit(1);
}

const expectedKeysSet = new Set(expectedKeys);
const localeFiles = fs.readdirSync(localesDir)
  .filter(f => f.endsWith('.json') && f !== 'schema.json');

let hasFailed = false;

// 2. Validate each language file
for (const file of localeFiles) {
  const filePath = path.join(localesDir, file);
  console.log(`- Checking ${file}...`);
  
  let content;
  try {
    content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    console.error(`  ❌ Error parsing JS/JSON: ${e.message}`);
    hasFailed = true;
    continue;
  }

  const fileKeys = Object.keys(content);
  const fileKeysSet = new Set(fileKeys);

  // Check for missing keys
  const missingKeys = expectedKeys.filter(k => !fileKeysSet.has(k));
  if (missingKeys.length > 0) {
    console.error(`  ❌ Missing keys (${missingKeys.length}):`);
    missingKeys.slice(0, 10).forEach(k => console.error(`     - ${k}`));
    if (missingKeys.length > 10) {
      console.error(`     - ... and ${missingKeys.length - 10} more`);
    }
    hasFailed = true;
  }

  // Check for extraneous keys not in schema
  const extraKeys = fileKeys.filter(k => !expectedKeysSet.has(k));
  if (extraKeys.length > 0) {
    console.error(`  ❌ Extraneous keys not in schema (${extraKeys.length}):`);
    extraKeys.slice(0, 10).forEach(k => console.error(`     - ${k}`));
    if (extraKeys.length > 10) {
      console.error(`     - ... and ${extraKeys.length - 10} more`);
    }
    hasFailed = true;
  }
}

if (hasFailed) {
  console.error('\n❌ Language files validation failed! Please resolve the sync issues.');
  process.exit(1);
} else {
  console.log('\n✅ All language files successfully synced and match the reference schema perfectly!');
}
