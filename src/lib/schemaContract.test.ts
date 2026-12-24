import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import {
  CURRENT_SCHEMA_VERSION,
  detectSchemaVersion,
  normalizeProjectPaths,
  upgradeProject,
} from './schemaUtils';

const schemasDir = fileURLToPath(new URL('../../public/schemas/', import.meta.url));
const sampleDataPath = fileURLToPath(new URL('../../public/sample-data.json', import.meta.url));

const SNAPSHOT_SUFFIX = '.sample-data.json';

const readJson = (path: string) => JSON.parse(fs.readFileSync(path, 'utf8'));
const readSchema = (version: string) => readJson(`${schemasDir}${version}.json`);
const readSnapshot = (version: string) => readJson(`${schemasDir}${version}${SNAPSHOT_SUFFIX}`);
const readSampleProject = () => readJson(sampleDataPath);

const schemaFiles = fs.readdirSync(schemasDir).sort();
const publishedVersions = schemaFiles
  .filter((file) => file.endsWith('.json') && !file.endsWith(SNAPSHOT_SUFFIX))
  .map((file) => file.replace(/\.json$/, ''));
const snapshotVersions = schemaFiles
  .filter((file) => file.endsWith(SNAPSHOT_SUFFIX))
  .map((file) => file.replace(SNAPSHOT_SUFFIX, ''));

/** Returns the validation errors as "path message" lines; empty when valid. */
const schemaErrors = (schemaVersion: string, project: unknown): string[] => {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(readSchema(schemaVersion));
  validate(project);
  return (validate.errors ?? []).map((error) => `${error.instancePath || '/'} ${error.message}`);
};

const currentSchemaErrors = (project: unknown) => schemaErrors(CURRENT_SCHEMA_VERSION, project);

const firstNodeOf = (project: any) =>
  project.acts.flatMap((act: any) => act.scenes.flatMap((scene: any) => scene.nodes))[0];
const firstSceneOf = (project: any) => project.acts.flatMap((act: any) => act.scenes)[0];

const BARE_FILENAME = 'star.png';

describe('published schemas and the migration code', () => {
  it('names the newest published schema as the current schema version', () => {
    expect(CURRENT_SCHEMA_VERSION).toBe(publishedVersions.at(-1));
  });

  it.each(publishedVersions)('recognizes a project tagged with published version %s', (version) => {
    expect(detectSchemaVersion({ schemaVersion: version })).toBe(version);
  });

  it('keeps sample-data.json identical to the newest published snapshot', () => {
    expect(readSampleProject()).toEqual(readSnapshot(CURRENT_SCHEMA_VERSION));
  });
});

describe('published sample snapshots', () => {
  it.each(snapshotVersions)(
    'upgrades the %s snapshot to a project the current schema accepts',
    (version) => {
      const snapshot = readSnapshot(version);

      const upgraded = upgradeProject(snapshot, detectSchemaVersion(snapshot));

      expect(currentSchemaErrors(upgraded)).toEqual([]);
    },
  );

  it.each(snapshotVersions)('keeps every node of the %s snapshot through the upgrade', (version) => {
    const snapshot = readSnapshot(version);
    const nodeIdsOf = (project: any) =>
      project.acts
        .flatMap((act: any) => act.scenes.flatMap((scene: any) => scene.nodes ?? []))
        .map((node: any) => node.id);
    const nodeIdsBefore = nodeIdsOf(snapshot);

    const upgraded = upgradeProject(snapshot, detectSchemaVersion(snapshot));

    expect(nodeIdsOf(upgraded)).toEqual(nodeIdsBefore);
  });

  it.each(snapshotVersions)('validates the %s snapshot against its own schema', (version) => {
    expect(schemaErrors(version, readSnapshot(version))).toEqual([]);
  });
});

describe('sample project', () => {
  it('stores every asset under its category folder', () => {
    const sample = readSampleProject();

    expect(normalizeProjectPaths(structuredClone(sample))).toEqual(sample);
  });

  // AGENTS.md asks the sample project to showcase the whole schema.
  it('uses every top-level property the current schema defines', () => {
    const schemaProperties = Object.keys(readSchema(CURRENT_SCHEMA_VERSION).properties);
    const sample = readSampleProject();

    const unusedProperties = schemaProperties.filter((property) => !(property in sample));

    expect(unusedProperties).toEqual([]);
  });
});

describe('current schema', () => {
  it('rejects a project without a name', () => {
    const project = readSampleProject();
    delete project.projectName;

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it('rejects a project tagged with an older schema version', () => {
    const project = { ...readSampleProject(), schemaVersion: '26.06.06.23.37' };

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it('rejects a node whose routing type is not one the app supports', () => {
    const project = readSampleProject();
    firstNodeOf(project).routingType = 'Teleport';

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it('rejects a node without an id', () => {
    const project = readSampleProject();
    delete firstNodeOf(project).id;

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it('rejects a project whose languages are not a list', () => {
    const project = { ...readSampleProject(), projectLanguages: 'en-US' };

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it.each([
    ['empty', ''],
    ['blank', '   '],
  ])('rejects a project whose project id is %s', (_description, projectId) => {
    const project = { ...readSampleProject(), projectId };

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it('rejects a project icon without a category folder', () => {
    const project = { ...readSampleProject(), projectIcon: BARE_FILENAME };

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it.each([
    'displayImage',
    'audioFile',
    'audioVttFile',
    'photoOverlay',
  ])('rejects a node whose %s has no category folder', (property) => {
    const project = readSampleProject();
    firstNodeOf(project)[property] = BARE_FILENAME;

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it.each([
    'displayImages',
    'audioFiles',
    'audioVttFiles',
  ])('rejects a node whose per-language %s hold a path without a category folder', (property) => {
    const project = readSampleProject();
    firstNodeOf(project)[property] = { 'en-US': BARE_FILENAME };

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it.each([
    'displayImage',
    'backgroundLoop',
  ])('rejects a scene whose %s has no category folder', (property) => {
    const project = readSampleProject();
    firstSceneOf(project)[property] = BARE_FILENAME;

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  it('rejects an act whose display image has no category folder', () => {
    const project = readSampleProject();
    project.acts[0].displayImage = BARE_FILENAME;

    expect(currentSchemaErrors(project)).not.toEqual([]);
  });

  // The app prefixes paths on every export. The schema must accept exactly
  // what that leaves alone, or the app could export a file its own schema rejects.
  it.each([
    '',
    'None',
    BARE_FILENAME,
    'icons/star.png',
    '/star.png',
    'data:image/png;base64,AAAA',
    'https://example.test/star.png',
  ])('accepts the project icon %j exactly when the app would export it unchanged', (icon) => {
    const project = { ...readSampleProject(), projectIcon: icon };
    const exportedUnchanged = normalizeProjectPaths(project).projectIcon === icon;

    const accepted = currentSchemaErrors(project).length === 0;

    expect(accepted).toBe(exportedUnchanged);
  });
});
