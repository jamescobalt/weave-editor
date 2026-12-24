import { describe, expect, it } from 'vitest';
import {
  isUsableProjectId,
  newProjectId,
  projectIdForTarget,
  projectIdFromFile,
} from './projectIdentity';

const HARBOR_WALK_ID = 'project-harbor-walk';

describe('newProjectId', () => {
  it('returns an id a project can be identified by', () => {
    expect(isUsableProjectId(newProjectId())).toBe(true);
  });

  it('returns a different id on each call', () => {
    expect(newProjectId()).not.toBe(newProjectId());
  });
});

describe('isUsableProjectId', () => {
  it('accepts text with something in it', () => {
    expect(isUsableProjectId(HARBOR_WALK_ID)).toBe(true);
  });

  it.each([
    ['an empty text', ''],
    ['blank text', '   '],
    ['a number', 42],
    ['nothing', undefined],
    ['null', null],
  ])('rejects %s', (_description, value) => {
    expect(isUsableProjectId(value)).toBe(false);
  });
});

describe('projectIdFromFile', () => {
  it('returns the id the file stores', () => {
    expect(projectIdFromFile({ projectId: HARBOR_WALK_ID })).toBe(HARBOR_WALK_ID);
  });

  it('returns the production id for a file exported to the Test target', () => {
    const testExport = { projectId: projectIdForTarget(HARBOR_WALK_ID, 'Test') };

    expect(projectIdFromFile(testExport)).toBe(HARBOR_WALK_ID);
  });

  it.each([
    ['has no project id', {}],
    ['has an empty project id', { projectId: '' }],
    ['has a blank project id', { projectId: '  ' }],
    ['has a project id that is not text', { projectId: 42 }],
    ['is missing', undefined],
  ])('assigns a new id when the file %s', (_description, file) => {
    const assigned = projectIdFromFile(file);

    expect(isUsableProjectId(assigned)).toBe(true);
  });

  it('assigns a new id when the stored id is only the Test marking', () => {
    const onlyTestMarking = { projectId: projectIdForTarget('', 'Test') };

    const assigned = projectIdFromFile(onlyTestMarking);

    expect(isUsableProjectId(assigned)).toBe(true);
    expect(assigned).not.toBe(onlyTestMarking.projectId);
  });
});

describe('projectIdForTarget', () => {
  it.each(['Production', 'Local'] as const)('keeps the project id for the %s target', (target) => {
    expect(projectIdForTarget(HARBOR_WALK_ID, target)).toBe(HARBOR_WALK_ID);
  });

  it('gives the Test target an id different from the production id', () => {
    expect(projectIdForTarget(HARBOR_WALK_ID, 'Test')).not.toBe(HARBOR_WALK_ID);
  });

  // Opening a Test export and publishing it to Test again must reach the same
  // test project, not a second one.
  it('gives a reopened Test export the same Test id it was exported under', () => {
    const firstTestId = projectIdForTarget(HARBOR_WALK_ID, 'Test');
    const reopenedId = projectIdFromFile({ projectId: firstTestId });

    expect(projectIdForTarget(reopenedId, 'Test')).toBe(firstTestId);
  });
});
