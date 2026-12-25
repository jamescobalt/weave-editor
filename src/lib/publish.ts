import type { Act } from '../types';
import { assetPath, MediaCategory } from './media';

export interface Asset {
  /** Where the file goes in the project's bucket, e.g. 'music/theme.mp3'. */
  path: string;
  category: MediaCategory;
}
export interface FailedFile extends Asset {
  reason: 'unreadable' | 'upload';
  detail?: string;
}
export type PublishProgress =
  | { phase: 'checking' | 'manifest' }
  | { phase: 'uploading'; file: string; current: number; total: number };
export type PublishResult =
  | { status: 'published' }
  /** The project is on the server, but these files are not. */
  | { status: 'incomplete'; failed: FailedFile[]; total: number }
  /** Nothing was sent, because wiping would lose these files. */
  | { status: 'missing'; failed: FailedFile[] }
  | { status: 'failed'; error?: string; isUnauthorized?: boolean; mayBeWiped?: boolean };

interface Destination {
  apiBase: string;
  apiKey: string;
  projectId: string;
  projectName: string;
  readAsset: (path: string, category: MediaCategory) => Promise<Blob | null>;
  onProgress?: (progress: PublishProgress) => void;
  /** Milliseconds before the second and third try of an upload. */
  retryDelays?: number[];
}
interface Publication extends Destination {
  manifest: string;
  assets: Asset[];
  wipe: boolean;
  /** Files that may be missing from a wiped bucket, because the user was told that they can't be read. */
  allowMissing?: string[];
  /** Runs once it is certain that the project will be sent. */
  onBeforeSend?: () => void;
}

/** Every media file that a project uses, once each. */
export function collectAssets(project: { projectIcon?: string; acts: Act[] }): Asset[] {
  const assets = new Map<string, Asset>();
  const add = (file: string | null | undefined, category: MediaCategory) => {
    if (!file || file === 'None' || file.trim() === '' || file.startsWith('data:')) return;
    const path = assetPath(file, category);
    assets.set(path, { path, category });
  };
  const addAll = (byLanguage: Record<string, string> | undefined, category: MediaCategory) =>
    Object.values(byLanguage ?? {}).forEach((file) => add(file, category));

  add(project.projectIcon, 'icons');
  for (const act of project.acts) {
    add(act.displayImage, 'backgrounds');
    addAll(act.displayImages, 'backgrounds');
    for (const scene of act.scenes ?? []) {
      add(scene.displayImage, 'backgrounds');
      addAll(scene.displayImages, 'backgrounds');
      add(scene.backgroundLoop, 'music');
      addAll(scene.backgroundLoops, 'music');
      for (const node of scene.nodes ?? []) {
        add(node.displayImage, 'backgrounds');
        addAll(node.displayImages, 'backgrounds');
        add(node.audioFile, 'node-audio');
        addAll(node.audioFiles, 'node-audio');
        add(node.audioVttFile, 'node-cc');
        addAll(node.audioVttFiles, 'node-cc');
        add(node.photoOverlay, 'overlays');
        node.routingConfig?.buttons?.forEach((button) => add(button.sfx, 'sfx'));
      }
    }
  }
  return [...assets.values()];
}

const isTemporary = (status: number) => status >= 500 || status === 429 || status === 408;

/** Uploads one file. Returns what went wrong, or undefined when it arrived. */
async function upload(to: Destination, asset: Asset, contents: Blob): Promise<string | undefined> {
  const delays = to.retryDelays ?? [1000, 3000];
  for (let attempt = 0; ; attempt++) {
    let problem: string;
    let canRetry = true;
    try {
      const body = new FormData();
      body.append('projectId', to.projectId);
      body.append('projectName', to.projectName);
      body.append('file', contents, asset.path);
      body.append('clientVersion', '3.1.0');
      const response = await fetch(`${to.apiBase}/api/desktop/upload-file`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${to.apiKey}` },
        body,
      });
      if (response.ok) return undefined;
      problem = `HTTP ${response.status}`;
      canRetry = isTemporary(response.status);
    } catch (error) {
      problem = error instanceof Error ? error.message : String(error);
    }
    if (!canRetry || attempt >= delays.length) return problem;
    await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
  }
}

/** Uploads files, reading those whose contents are not given. Also used to retry the files that failed. */
export async function uploadAssets(to: Destination, assets: Asset[], contents = new Map<string, Blob>()): Promise<PublishResult> {
  const failed: FailedFile[] = [];
  for (const [index, { path, category }] of assets.entries()) {
    to.onProgress?.({ phase: 'uploading', file: path, current: index + 1, total: assets.length });
    const file = contents.get(path) ?? (await to.readAsset(path, category));
    if (!file) {
      failed.push({ path, category, reason: 'unreadable' });
      continue;
    }
    const detail = await upload(to, { path, category }, file);
    if (detail) failed.push({ path, category, reason: 'upload', detail });
  }
  return failed.length === 0 ? { status: 'published' } : { status: 'incomplete', failed, total: assets.length };
}

const readError = async (response: Response): Promise<string> => {
  const body = await response.json().catch(() => null);
  return body?.message || body?.error || `HTTP ${response.status}`;
};

/**
 * Sends the project, then its files. With `wipe` the server clears the project's bucket when it receives
 * the project, so every file is read first: a file that can't be read would be gone for good.
 */
export async function publishProject(publication: Publication): Promise<PublishResult> {
  const { apiBase, apiKey, assets, manifest, wipe, readAsset, onProgress } = publication;

  onProgress?.({ phase: 'checking' });
  const contents = new Map<string, Blob>();
  const missing: FailedFile[] = [];
  for (const { path, category } of assets) {
    const file = await readAsset(path, category);
    if (file) contents.set(path, file);
    else missing.push({ path, category, reason: 'unreadable' });
  }
  if (wipe && missing.some(({ path }) => !publication.allowMissing?.includes(path))) return { status: 'missing', failed: missing };

  publication.onBeforeSend?.();
  onProgress?.({ phase: 'manifest' });
  let response: Response;
  try {
    response = await fetch(`${apiBase}/api/desktop/sync-manifest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'X-Wipe-And-Replace': wipe ? 'true' : 'false',
      },
      body: manifest,
    });
  } catch {
    return { status: 'failed', mayBeWiped: wipe };
  }
  if (response.status === 401) return { status: 'failed', isUnauthorized: true };
  if (!response.ok) return { status: 'failed', error: await readError(response), mayBeWiped: wipe && response.status >= 500 };

  return uploadAssets(publication, assets, contents);
}
