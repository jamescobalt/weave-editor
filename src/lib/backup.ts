import type { ProjectState } from './project';

const BACKUP_KEY = 'backup_weave_project';
const ACTIVE_KEY = 'weave_editor_session_active';

export interface Backup {
  /** The project in the shape `projectFromData` reads. */
  data: any;
  version?: string;
  /** False only when the project was exported, or never changed, since it was opened. */
  unsaved: boolean;
}

/** The project this browser last worked on, or null if there is none or it cannot be read. */
export function readBackup(): Backup | null {
  try {
    const data = JSON.parse(localStorage.getItem(BACKUP_KEY) || 'null');
    if (!data || typeof data !== 'object' || !Array.isArray(data.acts)) return null;
    return { data, version: data.version, unsaved: data.unsaved !== false };
  } catch {
    return null;
  }
}

/** Returns false when the browser refuses, for example because its storage is full. */
export function writeBackup(project: ProjectState, { version, unsaved }: { version: string; unsaved: boolean }): boolean {
  try {
    localStorage.setItem(BACKUP_KEY, JSON.stringify({ ...project, version, unsaved, updatedAt: new Date().toISOString() }));
    return true;
  } catch (error) {
    console.error('Could not back up the project in this browser:', error);
    return false;
  }
}

/** Makes the next visit start at the welcome screen. The backup stays. */
export function markSessionInactive(): void {
  localStorage.removeItem(ACTIVE_KEY);
}

/** True when a reload should go straight back to the project instead of the welcome screen. */
export function isSessionActive(): boolean {
  try {
    return localStorage.getItem(ACTIVE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markSessionActive(): void {
  try {
    localStorage.setItem(ACTIVE_KEY, 'true');
  } catch {
    // Without storage the next visit starts at the welcome screen.
  }
}
