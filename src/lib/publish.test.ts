import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { collectAssets, publishProject, uploadAssets } from './publish';

const asset = (path: string) => ({ path, category: 'music' as const });
const requests: string[] = [];
/** Answers per file, in order; the last one repeats. 'offline' makes the request fail. */
let answers: Record<string, (number | 'offline')[]>;
let sentManifest: RequestInit | undefined;

beforeEach(() => {
  requests.length = 0;
  answers = {};
  sentManifest = undefined;
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const name = url.endsWith('sync-manifest') ? 'manifest' : ((init.body as FormData).get('file') as File).name;
    if (name === 'manifest') sentManifest = init;
    requests.push(name);
    const queue = answers[name] ?? [200];
    const answer = queue.length > 1 ? queue.shift()! : queue[0];
    if (answer === 'offline') throw new TypeError('Failed to fetch');
    return new Response(answer === 200 ? 'OK' : JSON.stringify({ message: `refused ${answer}` }), { status: answer });
  });
});
afterEach(() => vi.unstubAllGlobals());

const unreadable = new Set<string>();
const publication = (rest = {}) => ({
  apiBase: '', apiKey: 'key', projectId: 'p', projectName: 'P', manifest: '{}', wipe: false, retryDelays: [0, 0],
  assets: [asset('music/a.mp3'), asset('music/b.mp3')],
  readAsset: async (path: string) => (unreadable.has(path) ? null : new Blob(['x'])),
  ...rest,
});
afterEach(() => unreadable.clear());

describe('publishing', () => {
  it('sends the project first, then every file, also when the answer is not JSON', async () => {
    expect(await publishProject(publication({ wipe: true }))).toEqual({ status: 'published' });
    expect(requests).toEqual(['manifest', 'music/a.mp3', 'music/b.mp3']);
    expect(sentManifest?.headers).toMatchObject({ 'X-Wipe-And-Replace': 'true', Authorization: 'Bearer key' });
  });

  it('does not wipe when a file cannot be read, unless told to', async () => {
    unreadable.add('music/a.mp3');
    const onBeforeSend = vi.fn();
    const failed = [{ ...asset('music/a.mp3'), reason: 'unreadable' }];
    expect(await publishProject(publication({ wipe: true, onBeforeSend }))).toEqual({ status: 'missing', failed });
    expect(requests).toEqual([]);
    expect(onBeforeSend).not.toHaveBeenCalled();
    expect(await publishProject(publication({ wipe: true, allowMissing: ['music/b.mp3'] }))).toEqual({ status: 'missing', failed });
    expect(requests).toEqual([]);
    expect(await publishProject(publication({ wipe: true, allowMissing: ['music/a.mp3'] }))).toEqual({ status: 'incomplete', failed, total: 2 });
    expect(requests).toEqual(['manifest', 'music/b.mp3']);
  });

  it('tries again after a temporary problem', async () => {
    answers['music/a.mp3'] = [503, 'offline', 200];
    expect(await publishProject(publication())).toEqual({ status: 'published' });
    expect(requests).toEqual(['manifest', 'music/a.mp3', 'music/a.mp3', 'music/a.mp3', 'music/b.mp3']);
  });

  it('gives up after three tries, or at once when the server refuses the file', async () => {
    answers = { 'music/a.mp3': [500], 'music/b.mp3': [413] };
    expect(await publishProject(publication())).toEqual({
      status: 'incomplete', total: 2,
      failed: [{ ...asset('music/a.mp3'), reason: 'upload', detail: 'HTTP 500' }, { ...asset('music/b.mp3'), reason: 'upload', detail: 'HTTP 413' }],
    });
    expect(requests).toEqual(['manifest', 'music/a.mp3', 'music/a.mp3', 'music/a.mp3', 'music/b.mp3']);
  });

  it('retries only the files that failed, without sending the project or wiping again', async () => {
    answers['music/b.mp3'] = [413, 200];
    const result = await publishProject(publication({ wipe: true }));
    requests.length = 0;
    expect(await uploadAssets(publication(), result.status === 'incomplete' ? result.failed : [])).toEqual({ status: 'published' });
    expect(requests).toEqual(['music/b.mp3']);
  });

  it.each([
    [401, { status: 'failed', isUnauthorized: true }],
    [422, { status: 'failed', error: 'refused 422', mayBeWiped: false }],
    [500, { status: 'failed', error: 'refused 500', mayBeWiped: true }],
    ['offline' as const, { status: 'failed', mayBeWiped: true }],
  ])('uploads nothing when the project itself is answered with %s', async (answer, expected) => {
    answers.manifest = [answer];
    expect(await publishProject(publication({ wipe: true }))).toEqual(expected);
    expect(requests).toEqual(['manifest']);
  });
});

it('finds every media file of the sample project once, including button sounds', () => {
  const text = fs.readFileSync(new URL('../../public/sample-data.json', import.meta.url), 'utf8');
  const paths = collectAssets(JSON.parse(text)).map(({ path }) => path);
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths.filter((path) => path.startsWith('sfx/')).length).toBeGreaterThan(0);
  expect(paths.filter((path) => !fs.existsSync(new URL(`../../public/${path}`, import.meta.url))))
    // The sample's Spanish narration was never recorded.
    .toEqual(['vocals/dwc-narrator-es.wav']);
});
