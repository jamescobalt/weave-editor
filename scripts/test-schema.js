import fs from 'fs';
import path from 'path';
import Ajv from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { fileURLToPath } from 'url';
import { parse } from 'json-source-map';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const schemasDir = path.join(rootDir, 'public', 'schemas');
const schemaFiles = fs.readdirSync(schemasDir)
  .filter(f => f.endsWith('.json') && !f.endsWith('.sample-data.json'))
  .sort();

if (schemaFiles.length === 0) {
  console.error('No schema files found in /public/schemas');
  process.exit(1);
}

const latestSchemaPath = path.join(schemasDir, schemaFiles[schemaFiles.length - 1]);
console.log(`Testing against schema: ${schemaFiles[schemaFiles.length - 1]}`);

const schemaStr = fs.readFileSync(latestSchemaPath, 'utf8');
let parsedSchemaMap;
try {
  parsedSchemaMap = parse(schemaStr);
} catch (e) {
  console.error(`Error parsing schema JSON: ${e.message}`);
  process.exit(1);
}
const schema = parsedSchemaMap.data;

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

let validate;
try {
  validate = ajv.compile(schema);
} catch (e) {
  console.error(`Error compiling schema: ${e.message}`);
  process.exit(1);
}

const sampleDataPath = path.join(rootDir, 'public', 'sample-data.json');
const sampleDataStr = fs.readFileSync(sampleDataPath, 'utf8');
let sampleData;
try {
  sampleData = JSON.parse(sampleDataStr);
} catch (e) {
  console.error(`Error parsing sample data JSON: ${e.message}`);
  process.exit(1);
}

const valid = validate(sampleData);
if (!valid) {
  console.error(`Validation failed! Errors:`);
  validate.errors.forEach(err => {
    console.error(err);
    if (err.schemaPath) {
      let schemaPntr = err.schemaPath.replace(/^#/, '');
      let pointer = parsedSchemaMap.pointers[schemaPntr];
      if (pointer && pointer.value) {
        console.error(`  -> Failed near schema definition line: ${pointer.value.line + 1}`);
      } else {
        // Try parent pointer
        const parentPntr = schemaPntr.split('/').slice(0, -1).join('/');
        let parentPointer = parsedSchemaMap.pointers[parentPntr];
        if (parentPointer && parentPointer.value) {
          console.error(`  -> Failed near schema definition line: ${parentPointer.value.line + 1}`);
        } else {
          // Fallback search: find any pointer ending with schemaPntr
          const matchingKeys = Object.keys(parsedSchemaMap.pointers).filter(k => k.endsWith(schemaPntr));
          if (matchingKeys.length > 0 && parsedSchemaMap.pointers[matchingKeys[0]]?.value) {
            console.error(`  -> Failed near schema definition line: ${parsedSchemaMap.pointers[matchingKeys[0]].value.line + 1}`);
          } else {
            console.error(`  -> Failed near schema definition line: <unknown>`);
          }
        }
      }
    }
  });
  process.exit(1);
} else {
  console.log('Sample data successfully validated against the latest schema!');
  
  // Also run the locales validation test
  try {
    await import('./test-locales.js');
  } catch (err) {
    console.error('Locales verification failed:', err);
    process.exit(1);
  }
}
