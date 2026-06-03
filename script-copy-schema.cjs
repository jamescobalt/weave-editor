const fs = require('fs');

const date = '26.06.03.05.15';
const oldSchemaStr = fs.readFileSync('public/schemas/26.06.03.02.50.json', 'utf8');
const schema = JSON.parse(oldSchemaStr);

schema.$id = `https://CleverAdventure.com/project-${date}.schema.json`;
schema.title = `Weave Project Schema ${date}`;
schema.description = `Schema for Weave ${date} projects (Added photoOverlay).`;
schema.properties.schemaVersion.const = date;

schema.properties.acts.items.properties.scenes.items.properties.nodes.items.properties.photoOverlay = { "type": "string" };

fs.writeFileSync(`public/schemas/${date}.json`, JSON.stringify(schema, null, 2) + "\n");
console.log('Schema copied and updated');
