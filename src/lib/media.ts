import { localFile, localUrl } from './localMedia';

export type MediaCategory = 'backgrounds' | 'music' | 'sfx' | 'vocals' | 'node-audio' | 'icons' | 'node-cc' | 'overlays';
interface SampleFile {
  name: string;
  /** Seconds. */
  length?: number;
}

export const VOCAL_SAMPLE_FILES = [{ name: 'dwc-narrator.wav', length: 10.92 }];
const CC_SAMPLE_FILES = [{ name: 'dwc-narrator.wav.vtt' }];
export const MUSIC_SAMPLE_FILES = [
  { name: 'funky-loop.wav', length: 9.15 },
  { name: 'stratosphere-music.wav', length: 62.43 },
  { name: 'livemylife.mp3', length: 151.2 },
];
export const SFX_SAMPLE_FILES = ['confirmation_001.ogg', 'confirmation_004.ogg', 'error_003.ogg', 'error_008.ogg', 'glass_004.ogg', 'laser1.ogg', 'maximize_005.ogg', 'minimize_005.ogg', 'open_003.ogg', 'phaseJump1.ogg', 'powerUp1.ogg', 'powerUp9.ogg', 'question_003.ogg', 'switch_001.ogg', 'switch_002.ogg'];
const ICON_SAMPLE_FILES = ['bomb.png', 'prize.png', 'skyrocket.png', 'star.png'];
const BACKGROUND_SAMPLE_FILES = ['ace-card.jpg', 'book-reading.jpg', 'card-suite-pattern.jpg', 'looping-lightning.mp4', 'looping-moon.mp4', 'mystery-man.jpg', 'new-chapter.jpg', 'puzzle.jpg', 'suspect.jpg', 'think-outside-the-box.jpg'];
const OVERLAY_SAMPLE_FILES = ['yellow-poloroid-frame.png'];

const named = (names: string[]): SampleFile[] => names.map((name) => ({ name }));
const SAMPLES: Record<MediaCategory, SampleFile[]> = {
  backgrounds: named(BACKGROUND_SAMPLE_FILES),
  icons: named(ICON_SAMPLE_FILES),
  overlays: named(OVERLAY_SAMPLE_FILES),
  sfx: named(SFX_SAMPLE_FILES),
  music: MUSIC_SAMPLE_FILES,
  vocals: VOCAL_SAMPLE_FILES,
  'node-audio': [...VOCAL_SAMPLE_FILES, ...MUSIC_SAMPLE_FILES],
  'node-cc': CC_SAMPLE_FILES,
};
export const getMediaOptions = (category: MediaCategory): SampleFile[] => SAMPLES[category];

/** The folder of the project's bucket that a file belongs in. */
export const assetFolder = (name: string, category: MediaCategory): string => {
  if (category === 'node-cc') return 'vocals';
  if (category !== 'node-audio') return category;
  return VOCAL_SAMPLE_FILES.some((file) => file.name === name) || name === 'dwc-narrator-es.wav' || name.endsWith('.vtt') ? 'vocals' : 'music';
};
export const assetPath = (file: string, category: MediaCategory): string =>
  file.includes('/') ? file : `${assetFolder(file, category)}/${file}`;

const SAMPLE_PATHS = new Set((Object.entries(SAMPLES) as [MediaCategory, SampleFile[]][])
  .flatMap(([category, files]) => files.map(({ name }) => assetPath(name, category))));
/** Whether an asset path is one of the files that come with the editor. */
export const isSampleFile = (path: string): boolean => SAMPLE_PATHS.has(path);

export const getMediaUrl = (filename?: string, category: MediaCategory = 'backgrounds'): string => {
  if (!filename || filename === 'None') return '';
  if (category === 'backgrounds' && filename.length > 20 && !filename.includes('.')) {
    return `https://images.unsplash.com/photo-${filename}?auto=format&fit=crop&q=80&w=800`;
  }
  const path = assetPath(filename, category);
  const local = isSampleFile(path) ? undefined : localUrl(path);
  if (local) return local;
  return new URL(path, new URL('.', window.location.href)).href;
};

/** Whether a URL leads to a media file rather than to nothing or to the app's own page. */
export async function isMediaReachable(url: string): Promise<boolean> {
  // Browsers refuse HEAD requests for files on the visitor's computer.
  if (url.startsWith('blob:')) return true;
  const response = await fetch(url, { method: 'HEAD' }).catch(() => null);
  return !!response?.ok && !response.headers.get('content-type')?.includes('text/html');
}

/** The contents of an asset, or null when there is no such file or it can't be read. */
export async function readAsset(filename: string, category: MediaCategory): Promise<Blob | null> {
  const path = assetPath(filename, category);
  const local = isSampleFile(path) ? undefined : localFile(path);
  try {
    if (local) {
      // Reading a byte finds out whether the file was moved or changed since the folder was read.
      await local.slice(0, 1).arrayBuffer();
      return local;
    }
    const response = await fetch(getMediaUrl(filename, category));
    if (!response.ok || response.headers.get('content-type')?.toLowerCase().includes('text/html')) return null;
    const contents = await response.blob();
    // Some hosts answer with the app's own page, without saying that it is HTML.
    const start = (await contents.slice(0, 300).text()).trim().toLowerCase();
    return start.startsWith('<!doctype html') || start.includes('<html') || start.includes('<head') ? null : contents;
  } catch {
    return null;
  }
}

/** The length of an audio file in seconds, or null when the browser can't tell. Never shorter than the file, so its end isn't cut off. */
export const measureDuration = (url: string): Promise<number | null> => new Promise((resolve) => {
  const audio = new Audio();
  const finish = (seconds: number | null) => {
    clearTimeout(timer);
    audio.removeAttribute('src');
    resolve(seconds);
  };
  const timer = setTimeout(() => finish(null), 10_000);
  audio.preload = 'metadata';
  audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) && audio.duration > 0 ? Math.ceil(audio.duration * 100) / 100 : null);
  audio.onerror = () => finish(null);
  audio.src = url;
});
