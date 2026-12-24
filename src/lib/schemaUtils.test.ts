import { describe, expect, it } from 'vitest';
import { isUsableProjectId } from './projectIdentity';
import {
  CURRENT_SCHEMA_VERSION,
  detectSchemaVersion,
  normalizeProjectPaths,
  upgradeProject,
} from './schemaUtils';

const SCENE_ID = 'scene-1-1';

const aNode = (overrides: Record<string, unknown> = {}) => ({
  id: '1',
  sceneId: SCENE_ID,
  title: 'Arrival',
  description: 'The visitor arrives.',
  routingType: 'Assign Node',
  routingConfig: {},
  ...overrides,
});

const anActWithEmptyScene = () => ({
  id: 'act-1',
  name: 'Act 1',
  scenes: [{ id: SCENE_ID, name: 'Scene 1' }],
});

const anActHolding = (...nodes: unknown[]) => ({
  id: 'act-1',
  name: 'Act 1',
  scenes: [{ id: SCENE_ID, name: 'Scene 1', nodes }],
});

/** A project in the pre-2026 shape: nodes in one flat list beside the acts. */
const aFlatProject = (overrides: Record<string, unknown> = {}) => ({
  projectName: 'Harbor Walk',
  nodes: [aNode()],
  acts: [anActWithEmptyScene()],
  ...overrides,
});

/** A project in the nested shape: nodes inside scenes inside acts. */
const aNestedProject = (schemaVersion: string, overrides: Record<string, unknown> = {}) => ({
  schemaVersion,
  projectName: 'Harbor Walk',
  acts: [anActHolding(aNode())],
  ...overrides,
});

const aCurrentProject = (overrides: Record<string, unknown> = {}) =>
  aNestedProject(CURRENT_SCHEMA_VERSION, {
    projectId: 'project-harbor-walk',
    projectType: 'Individual',
    acts: [{ id: 'prelude', name: 'Prelude', scenes: [] }, anActHolding(aNode())],
    ...overrides,
  });

const nestedNodesOf = (project: any) =>
  project.acts.flatMap((act: any) => (act.scenes ?? []).flatMap((scene: any) => scene.nodes ?? []));

describe('detectSchemaVersion', () => {
  it('reads the schema version from the version field when schemaVersion is absent', () => {
    const project = aFlatProject({ version: '1.1.0' });

    expect(detectSchemaVersion(project)).toBe('1.1.0');
  });

  it('prefers schemaVersion over the build stamp in version', () => {
    const buildStamp = '26.07.14.15.25';
    const project = aCurrentProject({ version: buildStamp });

    expect(detectSchemaVersion(project)).toBe(CURRENT_SCHEMA_VERSION);
  });

  it.each([
    { retiredTag: '2026.05.21', replacement: '26.05.18.05.42' },
    { retiredTag: '1.3.0', replacement: '2026.05.19' },
  ])('maps the retired tag $retiredTag to $replacement', ({ retiredTag, replacement }) => {
    const project = aFlatProject({ version: retiredTag });

    expect(detectSchemaVersion(project)).toBe(replacement);
  });

  it.each([
    { firstNodeRouting: 'Variable', expected: '0.8.0' },
    { firstNodeRouting: 'Buttons', expected: '0.5.0' },
    { firstNodeRouting: 'Assign Node', expected: '0.5.0' },
    { firstNodeRouting: undefined, expected: '0.1.0' },
  ])(
    'guesses $expected for an untagged project whose first node routes by $firstNodeRouting',
    ({ firstNodeRouting, expected }) => {
      const project = aFlatProject({ nodes: [aNode({ routingType: firstNodeRouting })] });

      expect(detectSchemaVersion(project)).toBe(expected);
    },
  );

  it('guesses 0.1.0 for an untagged project with an empty node list', () => {
    const project = aFlatProject({ nodes: [] });

    expect(detectSchemaVersion(project)).toBe('0.1.0');
  });

  it.each([
    { label: 'null', input: null },
    { label: 'a string', input: 'not a project' },
    { label: 'an empty object', input: {} },
    { label: 'an array', input: [] },
    { label: 'an object whose nodes are not a list', input: { nodes: 'oops' } },
    { label: 'an untagged project without a flat node list', input: { acts: [anActHolding(aNode())] } },
  ])('reports unknown for $label', ({ input }) => {
    expect(detectSchemaVersion(input)).toBe('unknown');
  });

  it('reports unknown for a nested project tagged with a version this app does not know', () => {
    const project = aNestedProject('99.01.01.00.00');

    expect(detectSchemaVersion(project)).toBe('unknown');
  });

  it('reports unknown for a flat project tagged with a version this app does not know', () => {
    const project = aFlatProject({ schemaVersion: '99.01.01.00.00' });

    expect(detectSchemaVersion(project)).toBe('unknown');
  });
});

describe('upgradeProject', () => {
  it.each(['0.8.0', '1.0.0', '1.1.0', '1.2.0'])(
    'brings a flat project tagged %s up to the current schema version',
    (legacyVersion) => {
      const project = aFlatProject({ version: legacyVersion });

      const upgraded: any = upgradeProject(project, legacyVersion);

      expect(upgraded.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    },
  );

  it.each(['2026.05.18', '2026.05.19', '26.05.18.05.42', '26.05.22.04.10', '26.06.06.23.37', '26.06.08.01.47'])(
    'brings a nested project tagged %s up to the current schema version',
    (olderVersion) => {
      const project = aNestedProject(olderVersion);

      const upgraded: any = upgradeProject(project, olderVersion);

      expect(upgraded.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    },
  );

  it.each(['1.0.0', '1.1.0', '1.2.0'])(
    'brings a flat project tagged %s through schemaVersion up to the current schema version',
    (legacyVersion) => {
      const project = aFlatProject({ schemaVersion: legacyVersion });

      const upgraded: any = upgradeProject(project, legacyVersion);

      expect(upgraded.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    },
  );

  it('upgrades a 0.8.0 project that has no node list', () => {
    const project = { version: '0.8.0', projectName: 'Harbor Walk', acts: [anActWithEmptyScene()] };

    const upgraded: any = upgradeProject(project, '0.8.0');

    expect(upgraded.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('gives a pre-0.8 node the Assign Node routing it never declared', () => {
    const undeclaredNode = aNode({ routingType: undefined, routingConfig: undefined });
    const project = aFlatProject({ nodes: [undeclaredNode] });

    const upgraded = upgradeProject(project, '0.1.0');

    expect(nestedNodesOf(upgraded)[0]).toMatchObject({ routingType: 'Assign Node', routingConfig: {} });
  });

  it('copies a 1.1.0 node title, description and button label into en-US translations', () => {
    const buttonsNode = aNode({
      routingType: 'Buttons',
      routingConfig: { buttons: [{ label: 'Continue' }] },
    });
    const project = aFlatProject({ version: '1.1.0', nodes: [buttonsNode] });

    const upgraded = upgradeProject(project, '1.1.0');

    expect(nestedNodesOf(upgraded)[0]).toMatchObject({
      titles: { 'en-US': 'Arrival' },
      descriptions: { 'en-US': 'The visitor arrives.' },
      routingConfig: { buttons: [{ label: 'Continue', labels: { 'en-US': 'Continue' } }] },
    });
  });

  it('moves each flat 1.2.0 node into the scene its sceneId names', () => {
    const harborNode = aNode({ id: '1', sceneId: 'scene-harbor' });
    const marketNode = aNode({ id: '2', sceneId: 'scene-market' });
    const project = aFlatProject({
      version: '1.2.0',
      nodes: [harborNode, marketNode],
      acts: [
        {
          id: 'act-1',
          name: 'Act 1',
          scenes: [
            { id: 'scene-harbor', name: 'Harbor' },
            { id: 'scene-market', name: 'Market' },
          ],
        },
      ],
    });

    const upgraded: any = upgradeProject(project, '1.2.0');

    const nodeIdsByScene = Object.fromEntries(
      upgraded.acts
        .flatMap((act: any) => act.scenes)
        .map((scene: any) => [scene.id, scene.nodes.map((node: any) => node.id)]),
    );
    // toMatchObject: a later step adds a Prelude scene this rule does not own.
    expect(nodeIdsByScene).toMatchObject({ 'scene-harbor': ['1'], 'scene-market': ['2'] });
  });

  it.each(['Link to External', 'End Sequence'])(
    'replaces the retired %s routing with Assign Node',
    (retiredRouting) => {
      const project = aNestedProject('2026.05.19', {
        acts: [anActHolding(aNode({ routingType: retiredRouting }))],
      });

      const upgraded = upgradeProject(project, '2026.05.19');

      expect(nestedNodesOf(upgraded)[0].routingType).toBe('Assign Node');
    },
  );

  it('adds a headings font to typography saved before headings existed', () => {
    const typographyWithoutHeadings = {
      default: { family: 'Lora', weight: '400' },
      subtitles: { family: 'Lora', weight: '500' },
      buttons: { family: 'Lora', weight: '600' },
    };
    const project = aNestedProject('26.05.20.03.34', { projectTypography: typographyWithoutHeadings });

    const upgraded = upgradeProject(project, '26.05.20.03.34');

    expect(upgraded.projectTypography).toMatchObject({
      ...typographyWithoutHeadings,
      headings: { family: expect.any(String), weight: expect.any(String) },
    });
  });

  it('puts a Prelude act in front of the acts of a project saved before Prelude existed', () => {
    const project = aNestedProject('26.05.22.04.10');

    const upgraded: any = upgradeProject(project, '26.05.22.04.10');

    expect(upgraded.acts.map((act: any) => act.id)).toEqual(['prelude', 'act-1']);
  });

  it('does not add a second Prelude act when the project already starts with one', () => {
    const project = aNestedProject('26.05.22.04.10', {
      acts: [{ id: 'prelude', name: 'Prelude', scenes: [] }, anActHolding(aNode())],
    });

    const upgraded: any = upgradeProject(project, '26.05.22.04.10');

    expect(upgraded.acts.map((act: any) => act.id)).toEqual(['prelude', 'act-1']);
  });

  it('gives a Barcode node saved without routes an empty route list', () => {
    const project = aNestedProject('26.05.23.07.54', {
      acts: [anActHolding(aNode({ routingType: 'Barcode', routingConfig: undefined }))],
    });

    const upgraded = upgradeProject(project, '26.05.23.07.54');

    expect(nestedNodesOf(upgraded)[0].routingConfig).toEqual({ barcodeRoutes: [] });
  });

  it('keeps the camera a Photo node already chose while defaulting the one it did not', () => {
    const project = aNestedProject('26.05.24.18.01', {
      acts: [anActHolding(aNode({ routingType: 'Photo', routingConfig: { photoCapture: 'Front Camera' } }))],
    });

    const upgraded = upgradeProject(project, '26.05.24.18.01');

    expect(nestedNodesOf(upgraded)[0].routingConfig).toEqual({
      photoCapture: 'Front Camera',
      photoUiPreview: expect.any(String),
    });
  });

  it('turns waitForUserInput off for a Buttons node saved before the option existed', () => {
    const project = aNestedProject('26.05.26.05.05', {
      acts: [anActHolding(aNode({ routingType: 'Buttons', routingConfig: { buttons: [] } }))],
    });

    const upgraded = upgradeProject(project, '26.05.26.05.05');

    expect(nestedNodesOf(upgraded)[0].routingConfig).toEqual({ buttons: [], waitForUserInput: false });
  });

  it('keeps project settings the author already chose instead of overwriting them with defaults', () => {
    const authorSettings = {
      projectButtonStyling: { bgHex: '#112233', labelHex: '#FFEEDD', borderRadius: 4, padding: '8px' },
      interfaceColors: { background: '#000000', highlights: '#FF00FF', headings: '#EEEEEE', text: '#CCCCCC' },
      projectTimezone: 'Europe/Berlin',
      projectType: 'Individual',
      projectCCEnabled: true,
      projectCharactersEnabled: true,
      projectCharacters: [{ id: 'guide', name: 'Guide', directory: 'guide' }],
      projectSurveyUrl: 'https://example.test/survey',
      projectEnableVideoFeedback: true,
      projectId: 'project-harbor-walk',
    };
    const project = aFlatProject({ version: '0.8.0', ...authorSettings });

    const upgraded = upgradeProject(project, '0.8.0');

    expect(upgraded).toMatchObject(authorSettings);
  });

  it('assigns a project id to a project saved before ids existed', () => {
    const project = aNestedProject('26.06.03.05.15');

    const upgraded = upgradeProject(project, '26.06.03.05.15');

    expect(upgraded.projectId).toMatch(/^project-.+/);
  });

  // Ids are deliberately not derived from the file: two authors who start from
  // the same legacy file must not end up sharing a project id.
  it('assigns a different project id each time the same id-less file is upgraded', () => {
    const sharedLegacyFile = aNestedProject('26.06.03.05.15');

    const firstAuthorCopy = upgradeProject(sharedLegacyFile, '26.06.03.05.15');
    const secondAuthorCopy = upgradeProject(sharedLegacyFile, '26.06.03.05.15');

    expect(secondAuthorCopy.projectId).not.toBe(firstAuthorCopy.projectId);
  });

  it('treats a project without a project type as a Group project', () => {
    const project = aNestedProject('26.06.06.23.37');

    const upgraded = upgradeProject(project, '26.06.06.23.37');

    expect(upgraded.projectType).toBe('Group');
  });

  // 26.06.06.23.37 predates category folders; 26.06.08.01.47 introduced them
  // but its schema still accepted bare filenames.
  it.each(['26.06.06.23.37', '26.06.08.01.47'])(
    'prefixes bare asset filenames when upgrading a %s project',
    (version) => {
      const project = aNestedProject(version, {
        acts: [anActHolding(aNode({ displayImage: 'harbor.jpg' }))],
      });

      const upgraded = upgradeProject(project, version);

      expect(nestedNodesOf(upgraded)[0].displayImage).toBe('backgrounds/harbor.jpg');
    },
  );

  it.each([
    ['empty', ''],
    ['blank', '   '],
  ])('assigns a project id when the id in a 26.06.08.01.47 project is %s', (_description, projectId) => {
    const project = aNestedProject('26.06.08.01.47', { projectId });

    const upgraded = upgradeProject(project, '26.06.08.01.47');

    expect(isUsableProjectId(upgraded.projectId)).toBe(true);
  });

  it('keeps the project id a 26.06.08.01.47 project already has', () => {
    const project = aNestedProject('26.06.08.01.47', { projectId: 'project-harbor-walk' });

    const upgraded = upgradeProject(project, '26.06.08.01.47');

    expect(upgraded.projectId).toBe('project-harbor-walk');
  });

  it('returns a current-version project unchanged', () => {
    const project = aCurrentProject();

    const upgraded = upgradeProject(structuredClone(project), CURRENT_SCHEMA_VERSION);

    expect(upgraded).toEqual(project);
  });

  it('changes nothing more when its own output is upgraded again', () => {
    const project = aFlatProject({ version: '0.8.0', projectId: 'project-harbor-walk' });
    const upgradedOnce = upgradeProject(project, '0.8.0');

    const upgradedTwice = upgradeProject(structuredClone(upgradedOnce), CURRENT_SCHEMA_VERSION);

    expect(upgradedTwice).toEqual(upgradedOnce);
  });

  it('leaves the project object it was given unmodified', () => {
    const project = aNestedProject('26.05.26.05.05', {
      acts: [anActHolding(aNode({ routingType: 'Buttons', routingConfig: { buttons: [] } }))],
    });
    const original = structuredClone(project);

    upgradeProject(project, '26.05.26.05.05');

    expect(project).toEqual(original);
  });
});

describe('normalizeProjectPaths', () => {
  it('prefixes every bare asset filename in a nested project with its category folder', () => {
    const project = {
      projectIcon: 'star.png',
      acts: [
        {
          id: 'act-1',
          displayImage: 'act.jpg',
          displayImages: { 'es-MX': 'act-es.jpg' },
          scenes: [
            {
              id: SCENE_ID,
              displayImage: 'scene.jpg',
              displayImages: { 'es-MX': 'scene-es.jpg' },
              backgroundLoop: 'waves.mp3',
              backgroundLoops: { 'es-MX': 'waves-es.mp3' },
              nodes: [
                {
                  id: '1',
                  displayImage: 'node.jpg',
                  displayImages: { 'es-MX': 'node-es.jpg' },
                  audioFile: 'theme.wav',
                  audioFiles: { 'es-MX': 'theme-es.wav' },
                  audioVttFile: 'captions.vtt',
                  audioVttFiles: { 'es-MX': 'captions-es.vtt' },
                  photoOverlay: 'frame.png',
                },
              ],
            },
          ],
        },
      ],
    };

    const normalized = normalizeProjectPaths(project);

    expect(normalized).toEqual({
      projectIcon: 'icons/star.png',
      acts: [
        {
          id: 'act-1',
          displayImage: 'backgrounds/act.jpg',
          displayImages: { 'es-MX': 'backgrounds/act-es.jpg' },
          scenes: [
            {
              id: SCENE_ID,
              displayImage: 'backgrounds/scene.jpg',
              displayImages: { 'es-MX': 'backgrounds/scene-es.jpg' },
              backgroundLoop: 'music/waves.mp3',
              backgroundLoops: { 'es-MX': 'music/waves-es.mp3' },
              nodes: [
                {
                  id: '1',
                  displayImage: 'backgrounds/node.jpg',
                  displayImages: { 'es-MX': 'backgrounds/node-es.jpg' },
                  audioFile: 'music/theme.wav',
                  audioFiles: { 'es-MX': 'music/theme-es.wav' },
                  audioVttFile: 'vocals/captions.vtt',
                  audioVttFiles: { 'es-MX': 'vocals/captions-es.vtt' },
                  photoOverlay: 'overlays/frame.png',
                },
              ],
            },
          ],
        },
      ],
    });
  });

  it('prefixes bare asset filenames in the flat node list of a legacy project', () => {
    const project = {
      nodes: [{ id: '1', displayImage: 'node.jpg', audioFile: 'theme.wav', audioVttFile: 'captions.vtt' }],
    };

    const normalized = normalizeProjectPaths(project);

    expect(normalized.nodes[0]).toMatchObject({
      displayImage: 'backgrounds/node.jpg',
      audioFile: 'music/theme.wav',
      audioVttFile: 'vocals/captions.vtt',
    });
  });

  it.each(['dwc-narrator.wav', 'dwc-narrator-es.wav'])(
    'files the sample narrator recording %s under vocals instead of music',
    (narratorRecording) => {
      const project = { nodes: [{ id: '1', audioFile: narratorRecording }] };

      const normalized = normalizeProjectPaths(project);

      expect(normalized.nodes[0].audioFile).toBe(`vocals/${narratorRecording}`);
    },
  );

  it.each([
    { label: 'the None placeholder', value: 'None' },
    { label: 'an empty value', value: '' },
    { label: 'a path that already has a folder', value: 'vocals/guide.wav' },
    { label: 'a data URI', value: 'data:image/png;base64,AAAA' },
    { label: 'a web URL', value: 'https://cdn.example.test/harbor.jpg' },
  ])('leaves $label as it is', ({ value }) => {
    const project = { nodes: [{ id: '1', displayImage: value }] };

    const normalized = normalizeProjectPaths(project);

    expect(normalized.nodes[0].displayImage).toBe(value);
  });

  it('changes nothing more when its own output is normalized again', () => {
    const project = { projectIcon: 'star.png', nodes: [{ id: '1', audioFile: 'theme.wav' }] };
    const normalizedOnce = normalizeProjectPaths(project);

    const normalizedTwice = normalizeProjectPaths(structuredClone(normalizedOnce));

    expect(normalizedTwice).toEqual(normalizedOnce);
  });

  it('returns a value that is not a project as it is', () => {
    expect(normalizeProjectPaths(null)).toBeNull();
  });

  it('leaves a value that is not text as it is', () => {
    const notAFilename = 42;
    const project = { nodes: [{ id: '1', audioFile: notAFilename }] };

    const normalized = normalizeProjectPaths(project);

    expect(normalized.nodes[0].audioFile).toBe(notAFilename);
  });

  it('leaves the project object it was given unmodified', () => {
    const project = { nodes: [{ id: '1', audioFiles: { 'es-MX': 'theme-es.wav' } }] };
    const original = structuredClone(project);

    normalizeProjectPaths(project);

    expect(project).toEqual(original);
  });
});
