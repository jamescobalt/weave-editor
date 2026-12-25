import { afterEach, describe, expect, it, vi } from 'vitest';

const started: string[] = [];
vi.mock('tone', () => {
  class Player {
    buffer: { loaded: boolean; get: () => unknown } | null = null;
    url = '';
    connect() { return this; }
    toDestination() { return this; }
    async load(url: string) {
      this.url = url;
      this.buffer = { loaded: true, get: () => ({}) };
    }
    start() { started.push(this.url); }
    dispose() { this.buffer = null; }
  }
  return { Player, Volume: class { toDestination() { return this; } }, now: () => 0, gainToDb: () => 0 };
});
const { toneManager } = await import('./tone');

const ok = new Response(null, { headers: { 'content-type': 'audio/wav' } });
/** Browsers answer HEAD requests for blob: URLs with an error. */
const refuseBlobs = (answer: () => Promise<Response>) => vi.stubGlobal('fetch', vi.fn(async (url: string) => {
  if (url.startsWith('blob:')) throw new TypeError('Failed to fetch');
  return answer();
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  toneManager.removeAudio('1');
  started.length = 0;
});

describe('audio player', () => {
  it('plays files from the media folder', async () => {
    refuseBlobs(async () => ok);
    await toneManager.loadAudio('1', 'blob:a');
    toneManager.play('1');
    await toneManager.playSFX('blob:b');
    expect(started).toEqual(['blob:a', 'blob:b']);
  });

  it.each([['fails', () => new Response(null, { status: 404 })], ['arrives', () => ok]])(
    'keeps the newer file when an older one %s late', async (_, answer) => {
      let respond = () => {};
      refuseBlobs(() => new Promise((resolve) => { respond = () => resolve(answer()); }));
      const older = toneManager.loadAudio('1', 'https://host/a.wav');
      await toneManager.loadAudio('1', 'blob:a');
      respond();
      await older;
      toneManager.play('1');
      expect(started).toEqual(['blob:a']);
    });

  it('tries a file again after it failed', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    let answer = new Response(null, { status: 404 });
    refuseBlobs(async () => answer);
    await toneManager.loadAudio('1', 'https://host/a.wav');
    expect(toneManager.isReady('1')).toBe(false);
    answer = ok;
    await toneManager.loadAudio('1', 'https://host/a.wav');
    expect(toneManager.isReady('1')).toBe(true);
  });
});
