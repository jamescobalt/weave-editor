import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Read App.tsx
const appTsxPath = path.join(rootDir, 'src', 'App.tsx');
const appTsxContent = fs.readFileSync(appTsxPath, 'utf8');

// Extract INITIAL_WORLD_STRUCTURE array
const worldStructureStartStr = 'const INITIAL_WORLD_STRUCTURE: Act[] = [';
const worldStructureStartIndex = appTsxContent.indexOf(worldStructureStartStr);
if (worldStructureStartIndex === -1) {
  console.error('Could not find INITIAL_WORLD_STRUCTURE in App.tsx');
  process.exit(1);
}

// Find matching bracket for INITIAL_WORLD_STRUCTURE
let bracketCount = 1;
let worldStructureEndIndex = -1;
let i = worldStructureStartIndex + worldStructureStartStr.length;
while (i < appTsxContent.length) {
  const char = appTsxContent[i];
  if (char === '[') {
    bracketCount++;
  } else if (char === ']') {
    bracketCount--;
    if (bracketCount === 0) {
      worldStructureEndIndex = i + 1;
      break;
    }
  }
  i++;
}

if (worldStructureEndIndex === -1) {
  console.error('Could not parse matching bracket for INITIAL_WORLD_STRUCTURE');
  process.exit(1);
}

const worldStructureStr = appTsxContent.substring(
  worldStructureStartIndex + 'const INITIAL_WORLD_STRUCTURE: Act[] ='.length,
  worldStructureEndIndex
);

// Extract INITIAL_NODES array
const nodesStartStr = 'const INITIAL_NODES: Node[] = [';
const nodesStartIndex = appTsxContent.indexOf(nodesStartStr);
if (nodesStartIndex === -1) {
  console.error('Could not find INITIAL_NODES in App.tsx');
  process.exit(1);
}

bracketCount = 1;
let nodesEndIndex = -1;
i = nodesStartIndex + nodesStartStr.length;
while (i < appTsxContent.length) {
  const char = appTsxContent[i];
  if (char === '[') {
    bracketCount++;
  } else if (char === ']') {
    bracketCount--;
    if (bracketCount === 0) {
      nodesEndIndex = i + 1;
      break;
    }
  }
  i++;
}

if (nodesEndIndex === -1) {
  console.error('Could not parse matching bracket for INITIAL_NODES');
  process.exit(1);
}

let nodesStr = appTsxContent.substring(
  nodesStartIndex + 'const INITIAL_NODES: Node[] ='.length,
  nodesEndIndex
);

// We need to evaluate nodesStr and worldStructureStr.
// Replace NodeStatus.IDLE with 'IDLE', NodeStatus.EXECUTING with 'EXECUTING', etc.
nodesStr = nodesStr.replace(/NodeStatus\.IDLE/g, '"IDLE"');
nodesStr = nodesStr.replace(/NodeStatus\.PENDING/g, '"PENDING"');
nodesStr = nodesStr.replace(/NodeStatus\.EXECUTING/g, '"EXECUTING"');
nodesStr = nodesStr.replace(/NodeStatus\.COMPLETED/g, '"COMPLETED"');

// Create mock environment variables/globals NodeStatus for evaluating the JS
const NodeStatus = {
  IDLE: 'IDLE',
  PENDING: 'PENDING',
  EXECUTING: 'EXECUTING',
  COMPLETED: 'COMPLETED'
};

let worldStructure, nodes;
try {
  // Use evaluation on code blocks to turn them into live arrays
  worldStructure = eval(worldStructureStr);
} catch (e) {
  console.error('Failed to parse INITIAL_WORLD_STRUCTURE:', e);
  process.exit(1);
}

try {
  nodes = eval(nodesStr);
} catch (e) {
  console.error('Failed to parse INITIAL_NODES:', e);
  process.exit(1);
}

// Read version from package.json
const packageJsonPath = path.join(rootDir, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const version = packageJson.version;

// Nest scenes and nodes
const nestedActs = worldStructure.map(act => ({
  ...act,
  scenes: (act.scenes || []).map(scene => ({
    ...scene,
    nodes: nodes.filter(n => n.sceneId === scene.id)
  }))
}));

// Build final object
const projectData = {
  projectId: "project-" + Date.now() + "-sample",
  projectName: "Sample Project",
  description: "This sample project charts a narrative journey structure based on the classic template of the hero's journey. It guides travelers from their modest beginnings, through tests, allies, and enemies, to their final transformation. It showcases the core narrative branchings and target routing mechanisms of the engine.",
  accessCode: "ADVENTURE123",
  authors: "Jane Doe, John Smith, Alice Johnson. Audio Licenses: CC-BY-SA 4.0 (Ambient Soundscapes), VFX Licenses: Royalty-Free Standard Commercial License.",
  acts: nestedActs,
  selectedActId: "act-1",
  projectScheduleType: "User initiated",
  projectSpecifiedTimes: [],
  projectRecurringConfig: [],
  projectLanguages: ["en-US", "es-419"],
  projectButtonStyling: {
    bgHex: "#333333",
    labelHex: "#FFFFFF",
    borderHex: "#333333",
    borderWidth: 1,
    borderStyle: "solid",
    borderRadius: 12,
    padding: "16px 24px",
    textAlign: "center",
    fontSize: "14px",
    textDecoration: "none"
  },
  projectIcon: "star.png",
  interfaceColors: {
    background: "#09090b",
    highlights: "#00E5FF",
    headings: "#FFFFFF",
    text: "#A1A1AA"
  },
  projectTypography: {
    default: { family: "Inter", weight: "normal" },
    headings: { family: "Space Grotesk", weight: "bold" },
    subtitles: { family: "Inter", weight: "normal" },
    buttons: { family: "Inter", weight: "medium" }
  },
  projectGeofences: [
    {
      id: "gf-village",
      name: "Village Boundary",
      json: JSON.stringify({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {},
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-70.05909355786285, 42.432317933675165],
                  [-71.0578210333, 42.432317933675165],
                  [-71.0578210333, 42.43161351590595],
                  [-70.05909355786285, 42.43161351590595],
                  [-70.05909355786285, 42.432317933675165]
                ]
              ]
            }
          }
        ]
      }, null, 2)
    }
  ],
  projectBarcodes: [
    {
      id: "bc-dragon",
      type: "QR Code",
      name: "Dragon Statue Plaque",
      value: "https://CleverAdventure.com/dragon-statue"
    }
  ],
  projectIBeacons: [
    {
      id: "beacon-market",
      major: 1,
      minor: 1,
      name: "Market Beacon"
    }
  ],
  projectIBeaconUUID: "E2C56DB5-DFFB-48D2-B060-D0F5A71096E0",
  schemaVersion: "26.06.08.01.47",
  version: version,
  exportedAt: new Date().toISOString()
};

// Write to public/sample-data.json
const sampleDataPath = path.join(rootDir, 'public', 'sample-data.json');
fs.writeFileSync(sampleDataPath, JSON.stringify(projectData, null, 2), 'utf8');
console.log('Successfully wrote public/sample-data.json');

// Write to active schemas directory
const schemaSamplePath = path.join(rootDir, 'public', 'schemas', '26.06.08.01.47.sample-data.json');
fs.writeFileSync(schemaSamplePath, JSON.stringify(projectData, null, 2), 'utf8');
console.log('Successfully wrote public/schemas/26.06.08.01.47.sample-data.json');
