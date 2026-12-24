export type PublishTarget = 'Production' | 'Test' | 'Local';

// A Test publish carries this suffix so it cannot overwrite the production
// project on the sync server.
const TEST_SUFFIX = '-test';

export function newProjectId(): string {
  return `project-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/** True when the value can identify a project: text with something in it. */
export function isUsableProjectId(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * The project's own id, as the editor holds it, for a project read from a file
 * or a backup. A Test export is the same project as its production
 * counterpart, so the Test suffix is removed. A file without a usable id gets
 * a new one.
 */
export function projectIdFromFile(data: { projectId?: unknown } | null | undefined): string {
  const stored = data?.projectId;
  if (!isUsableProjectId(stored)) return newProjectId();
  const own = stored.endsWith(TEST_SUFFIX) ? stored.slice(0, -TEST_SUFFIX.length) : stored;
  return isUsableProjectId(own) ? own : newProjectId();
}

/** The id a project is exported or published under for the given target. */
export function projectIdForTarget(projectId: string, target: PublishTarget): string {
  return target === 'Test' ? `${projectId}${TEST_SUFFIX}` : projectId;
}
