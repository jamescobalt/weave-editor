import { useSyncExternalStore } from 'react';
import { canonicalValue, isAmbiguous, resolvePath } from './localPaths';

/**
 * The folder on the visitor's computer that holds a project's own media.
 * Browsers hide where a chosen file is stored, so a folder has to be chosen once per project;
 * its handle is remembered in IndexedDB. Browsers without folder handles forget it on reload.
 */
export interface LocalMedia {
  projectId: string;
  /** 'locked': the folder is known, but the browser wants the visitor to allow access again. */
  status: 'none' | 'locked' | 'ready';
  name: string;
  /** Media files in the folder, relative to it, sorted. */
  paths: string[];
  isRemembered: boolean;
  /** Goes up each time files were found or changed. */
  filesVersion: number;
}

type FolderHandle = FileSystemDirectoryHandle & {
  values(): AsyncIterable<FileSystemDirectoryHandle | FileSystemFileHandle>;
  queryPermission?(options: { mode: 'read' }): Promise<PermissionState>;
  requestPermission?(options: { mode: 'read' }): Promise<PermissionState>;
};
type PickerWindow = Window & { showDirectoryPicker?(options: { id: string; mode: 'read' }): Promise<FolderHandle> };

const MEDIA_FILE = /\.(wav|mp3|ogg|oga|m4a|aac|flac|mid|vtt|srt|png|jpe?g|gif|webp|svg|avif|mp4|webm|mov)$/i;
const MAX_DEPTH = 6;

let media: LocalMedia = { projectId: '', status: 'none', name: '', paths: [], isRemembered: false, filesVersion: 0 };
let folder: FolderHandle | null = null;
let files = new Map<string, File>();
const urls = new Map<File, string>();
const listeners = new Set<() => void>();

const publish = (changes: Partial<LocalMedia>) => {
  media = { ...media, ...changes };
  listeners.forEach((listener) => listener());
};

export const useLocalMedia = (): LocalMedia =>
  useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, () => media);

const setFiles = (next: Map<string, File>) => {
  const kept = new Set(next.values());
  for (const [file, url] of urls) {
    if (kept.has(file)) continue;
    URL.revokeObjectURL(url);
    urls.delete(file);
  }
  files = next;
};

const HANDLES = 'folders';
const withStore = <T,>(mode: IDBTransactionMode, use: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    const opening = indexedDB.open('weave_local_media', 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(HANDLES);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const database = opening.result;
      const transaction = database.transaction(HANDLES, mode);
      const request = use(transaction.objectStore(HANDLES));
      transaction.oncomplete = () => { database.close(); resolve(request.result); };
      transaction.onabort = () => { database.close(); reject(transaction.error); };
    };
  });

const canRead = async (directory: FolderHandle): Promise<boolean> =>
  ((await directory.queryPermission?.({ mode: 'read' })) ?? 'granted') === 'granted';

async function readFolder(directory: FolderHandle, prefix = '', depth = 0, found = new Map<string, File>()): Promise<Map<string, File>> {
  const entries: (FileSystemDirectoryHandle | FileSystemFileHandle)[] = [];
  for await (const entry of directory.values()) entries.push(entry);
  await Promise.all(entries.map(async (entry) => {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') return;
    try {
      if (entry.kind === 'directory') {
        if (depth < MAX_DEPTH) await readFolder(entry as FolderHandle, `${prefix}${entry.name}/`, depth + 1, found);
      } else if (MEDIA_FILE.test(entry.name)) {
        found.set(prefix + entry.name, await (entry as FileSystemFileHandle).getFile());
      }
    } catch {
      // A file another program is just replacing, or a folder without access, must not hide all the others.
    }
  }));
  return found;
}

/** Reads the folder again. Files that did not change keep their URL, so nothing reloads needlessly. */
export async function rescanLocalFolder(): Promise<void> {
  const directory = folder;
  if (!directory || media.status !== 'ready') return;
  if (!(await canRead(directory))) {
    // Browsers can take access back while the page is open.
    if (folder !== directory) return;
    setFiles(new Map());
    publish({ status: 'locked', paths: [] });
    return;
  }
  const found = await readFolder(directory).catch((error) =>
    // The folder was moved, renamed or unplugged. After any other problem, what was read before still counts.
    ((error as DOMException).name === 'NotFoundError' ? new Map<string, File>() : null));
  if (!found || folder !== directory) return;
  let hasChanged = found.size !== files.size;
  for (const [path, file] of found) {
    const known = files.get(path);
    if (known && known.size === file.size && known.lastModified === file.lastModified) found.set(path, known);
    else hasChanged = true;
  }
  if (!hasChanged) return;
  setFiles(found);
  publish({ paths: [...found.keys()].sort(), filesVersion: media.filesVersion + 1 });
}

/** Switches to the folder that was last chosen for this project, if any. */
export async function openLocalMedia(projectId: string): Promise<void> {
  if (media.projectId === projectId) return;
  folder = null;
  setFiles(new Map());
  publish({ projectId, status: 'none', name: '', paths: [], isRemembered: false });
  const remembered: FolderHandle | undefined = await withStore('readonly', (store) => store.get(projectId)).catch(() => undefined);
  if (!remembered || media.projectId !== projectId || folder) return;
  const isAllowed = await canRead(remembered);
  if (media.projectId !== projectId || folder) return;
  folder = remembered;
  if (isAllowed) {
    publish({ status: 'ready', name: remembered.name, isRemembered: true });
    await rescanLocalFolder();
  } else {
    publish({ status: 'locked', name: remembered.name, isRemembered: true });
  }
}

/** Asks the visitor to allow access to the remembered folder. Browsers accept this only in response to a click. */
export async function unlockLocalFolder(): Promise<void> {
  if (!folder || media.status !== 'locked') return;
  const permission = await folder.requestPermission?.({ mode: 'read' }).catch(() => 'denied' as const);
  if (permission !== 'granted') return;
  publish({ status: 'ready' });
  await rescanLocalFolder();
}

const pickWithInput = (): Promise<File[]> => new Promise((resolve) => {
  const input = document.createElement('input');
  input.type = 'file';
  input.webkitdirectory = true;
  input.onchange = () => resolve(Array.from(input.files ?? []));
  input.oncancel = () => resolve([]);
  input.click();
});

/** Lets the visitor choose the folder for the open project. */
export async function chooseLocalFolder(): Promise<void> {
  const { projectId } = media;
  const showPicker = (window as PickerWindow).showDirectoryPicker;
  if (showPicker) {
    let picked: FolderHandle | undefined;
    try {
      picked = await showPicker.call(window, { id: 'weave-media', mode: 'read' });
    } catch (error) {
      if ((error as DOMException).name === 'AbortError') return;
      // Embedded pages may not open this picker; the file input below still works there.
    }
    if (picked) {
      const found = await readFolder(picked).catch(() => new Map<string, File>());
      if (media.projectId !== projectId) return;
      const isRemembered = await withStore('readwrite', (store) => store.put(picked, projectId)).then(() => true, () => false);
      folder = picked;
      setFiles(found);
      publish({ status: 'ready', name: picked.name, paths: [...found.keys()].sort(), isRemembered, filesVersion: media.filesVersion + 1 });
      return;
    }
  }
  const picked = await pickWithInput();
  if (picked.length === 0 || media.projectId !== projectId) return;
  const name = picked[0].webkitRelativePath.split('/')[0];
  const found = new Map(picked
    .map((file): [string, File] => [file.webkitRelativePath.split('/').slice(1).join('/'), file])
    .filter(([path]) => MEDIA_FILE.test(path)));
  folder = null;
  setFiles(found);
  publish({ status: 'ready', name, paths: [...found.keys()].sort(), isRemembered: false, filesVersion: media.filesVersion + 1 });
}

export async function forgetLocalFolder(): Promise<void> {
  folder = null;
  setFiles(new Map());
  publish({ status: 'none', name: '', paths: [], isRemembered: false });
  await withStore('readwrite', (store) => store.delete(media.projectId)).catch(() => {});
}

/** The path inside the folder that an asset path of the project stands for. */
export const localPath = (assetPath: string): string | undefined =>
  media.status === 'ready' ? resolvePath(media.paths, assetPath) : undefined;

/** Whether the folder has several files that an asset path could stand for. */
export const isLocalPathAmbiguous = (assetPath: string): boolean =>
  media.status === 'ready' && isAmbiguous(media.paths, assetPath);

/** The captions that belong to an audio file: next to it, else the only file of that name in the folder. */
export function captionPathFor(audioPath: string): string {
  const beside = `${audioPath}.vtt`;
  if (localPath(beside)) return beside;
  const elsewhere = localPath(`vocals/${beside.split('/').pop()}`);
  return elsewhere ? canonicalValue(elsewhere, 'vocals') : beside;
}

export const localFile = (assetPath: string): File | undefined => {
  const path = localPath(assetPath);
  return path === undefined ? undefined : files.get(path);
};

export function localUrl(assetPath: string): string | undefined {
  const file = localFile(assetPath);
  if (!file) return undefined;
  const url = urls.get(file) ?? URL.createObjectURL(file);
  urls.set(file, url);
  return url;
}
