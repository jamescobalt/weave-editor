import type { Page, Route } from '@playwright/test';
import { card, expect, node, open, openSample, project, saved, savedNode, selectNode, test } from './helpers';

/** A silent WAV file of the given length. */
const wav = (seconds: number): number[] => {
  const rate = 8000;
  const size = Math.round(seconds * rate);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + size, 4); header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24); header.writeUInt32LE(rate, 28); header.writeUInt16LE(1, 32); header.writeUInt16LE(8, 34);
  header.write('data', 36); header.writeUInt32LE(size, 40);
  return [...header, ...Buffer.alloc(size, 128)];
};

/** Makes the folder picker return a real folder from the browser's private file system, holding these files. */
const provideFolder = (page: Page, files: Record<string, number[]>) => page.addInitScript(async (contents) => {
  (window as any).showDirectoryPicker = async () => {
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle('My Story', { create: true });
    for (const [path, bytes] of Object.entries(contents)) {
      const names = path.split('/');
      let directory = folder;
      for (const name of names.slice(0, -1)) directory = await directory.getDirectoryHandle(name, { create: true });
      const writer = await (await directory.getFileHandle(names.at(-1)!, { create: true })).createWritable();
      await writer.write(new Uint8Array(bytes));
      await writer.close();
    }
    return folder;
  };
}, files);

const audioPicker = (page: Page) => page.locator('select', { has: page.locator('option[value="custom"]') }).first();

test.describe('media folder', () => {
  test('a file from the folder can be chosen, gets its real length and survives a reload', async ({ page }) => {
    await provideFolder(page, { 'forest/intro.wav': wav(2.5), 'notes.txt': [1] });
    await open(page, project([node('1', 1, 0)]));
    await selectNode(page, 'Card 1');
    await audioPicker(page).selectOption('custom');
    await page.getByRole('button', { name: 'Choose media folder' }).click();
    await audioPicker(page).selectOption({ label: 'forest/intro.wav' });
    await expect.poll(() => savedNode(page, '1')).toMatchObject({ audioFile: 'music/intro.wav', audioFileLength: 2.5, duration: 2.5 });
    await expect(page.locator('wave-audio-path-player')).toHaveAttribute('src', /^blob:/);
    await page.reload();
    await selectNode(page, 'Card 1');
    await expect(audioPicker(page)).toHaveValue('local:forest/intro.wav');
    await expect(page.locator('wave-audio-path-player')).toHaveAttribute('src', /^blob:/);
  });

  test('choosing the folder later finds the files already used, as one undo step', async ({ page }) => {
    await provideFolder(page, { 'intro.wav': wav(3) });
    await open(page, project([node('1', 1, 0, { audioFile: 'music/intro.wav', audioFileLength: 15, duration: 15 })]));
    await selectNode(page, 'Card 1');
    await expect(page.getByText('To play and publish intro.wav, choose the folder it is in.')).toBeVisible();
    await page.getByRole('button', { name: 'Choose media folder' }).click();
    await expect.poll(async () => (await savedNode(page, '1')).audioFileLength).toBe(3);
    await page.keyboard.press('Control+z');
    await expect.poll(async () => (await savedNode(page, '1')).audioFileLength).toBe(15);
  });

  test('a file outside the folder is pointed out', async ({ page }) => {
    await provideFolder(page, { 'other.wav': wav(1) });
    await open(page, project([node('1', 1, 0, { audioFile: 'music/intro.wav', audioFileLength: 15 })]));
    await selectNode(page, 'Card 1');
    await page.getByRole('button', { name: 'Choose media folder' }).click();
    await expect(page.getByText(/intro\.wav is not in the media folder/)).toBeVisible();
  });

  test('project settings show the folder and can disconnect it', async ({ page }) => {
    await provideFolder(page, { 'a.wav': wav(1), 'b.png': [1] });
    await openSample(page);
    await page.keyboard.press('Control+p');
    await expect(page.getByText('No folder chosen yet.')).toBeVisible();
    await page.getByRole('button', { name: 'Choose media folder' }).last().click();
    await expect(page.getByText('“My Story”: 2 media files')).toBeVisible();
    await page.getByRole('button', { name: 'Disconnect' }).click();
    await expect(page.getByText('No folder chosen yet.')).toBeVisible();
  });
});

test.describe('playback', () => {
  const run = (page: Page) => page.getByTitle('Run (Ctrl+R)').click();
  const isPlaying = (page: Page) => page.getByTitle('Stop (Ctrl+R)');
  const scenes = (first: any[], second: any[]) => {
    const file = project(first);
    file.acts[0].scenes.push({ id: 'scene-1-2', name: 'Second', nodes: second });
    return file;
  };
  const currentScene = async (page: Page) => (await saved(page)).selectedSceneId;

  test('a choice made on a node holds until the node ends', async ({ page }) => {
    const buttons = [{ label: 'Left', nextNodeId: '2' }, { label: 'Onward', nextNodeId: 'next-scene' }];
    await open(page, scenes(
      [node('1', 1, 0, { routingType: 'Buttons', routingConfig: { buttons }, audioHold: 2500 }), node('2', 2, 0, { audioHold: 500 })],
      [node('3', 1, 0, { sceneId: 'scene-1-2', audioHold: 1500 })],
    ));
    await run(page);
    await page.getByRole('button', { name: 'Onward' }).click();
    await page.waitForTimeout(700);
    await expect(card(page, 'Card 1')).toBeVisible();
    await expect(card(page, 'Card 3')).toBeVisible();
    await expect(isPlaying(page)).toHaveCount(0);
  });

  test('a node that waits for input accepts Next Scene', async ({ page }) => {
    const buttons = [{ label: 'Onward', nextNodeId: 'next-scene' }];
    await open(page, scenes(
      [node('1', 1, 0, { routingType: 'Buttons', routingConfig: { buttons, waitForUserInput: true }, audioHold: 200 })],
      [node('3', 1, 0, { sceneId: 'scene-1-2', audioHold: 1500 })],
    ));
    await run(page);
    await page.waitForTimeout(800);
    await expect(isPlaying(page)).toBeVisible();
    await page.getByRole('button', { name: 'Onward' }).click();
    await expect(card(page, 'Card 3')).toBeVisible();
  });

  test('the countdown includes the pause before the audio', async ({ page }) => {
    const routingConfig = { buttons: [{ label: 'Go', nextNodeId: '1' }] };
    await open(page, project([node('1', 1, 0, { routingType: 'Buttons', routingConfig, audioPauseBefore: 6000, audioHold: 2000 })]));
    await run(page);
    await expect(page.getByText(/^[78]\s*s remaining/i)).toBeVisible();
    await page.getByTitle('Stop (Ctrl+R)').click();
  });

  test('a scene without a first step ends playback', async ({ page }) => {
    await open(page, scenes([node('1', 1, 0, { audioHold: 200, routingConfig: { assignedNodeId: 'next-scene' } })], []));
    await run(page);
    await expect.poll(() => currentScene(page)).toBe('scene-1-2');
    await expect(page.getByTitle('Run (Ctrl+R)')).toBeVisible();
  });
});

test.describe('publishing', () => {
  /** Stands in for the server and notes what it was sent. */
  const server = async (page: Page, answer: (route: Route, name: string) => Promise<void> = (route) => route.fulfill({ body: 'OK' })) => {
    const requests: string[] = [];
    await page.route('**/api/desktop/**', async (route) => {
      const request = route.request();
      const isManifest = request.url().endsWith('/sync-manifest');
      const name = isManifest ? `manifest wipe=${request.headers()['x-wipe-and-replace']}`
        : /name="file"; filename="([^"]+)"/.exec(request.postDataBuffer()!.toString('latin1'))![1];
      requests.push(name);
      await answer(route, name);
    });
    return requests;
  };
  const media = [node('1', 1, 0, { displayImage: 'backgrounds/puzzle.jpg', photoOverlay: 'overlays/yellow-poloroid-frame.png' })];
  const withMedia = () => project(media, { projectIcon: 'icons/star.png' });
  const files = ['icons/star.png', 'backgrounds/puzzle.jpg', 'overlays/yellow-poloroid-frame.png'];
  const openDialog = async (page: Page, { wipe }: { wipe: boolean }) => {
    await page.getByTitle('Publish', { exact: true }).click();
    if (wipe) await page.getByText('Wipe & Replace').click();
    await page.getByRole('button', { name: 'Proceed' }).click();
  };

  test('Wipe & Replace asks first, then sends the project before its files', async ({ page }) => {
    const requests = await server(page);
    await open(page, withMedia());
    await openDialog(page, { wipe: true });
    await expect(page.getByText(/clears all files in the Test bucket/)).toBeVisible();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).click();
    expect(requests).toEqual([]);
    await page.getByRole('button', { name: 'Proceed' }).click();
    await page.getByRole('button', { name: 'Wipe and publish' }).click();
    await expect(page.getByText('Success! Project successfully published.')).toBeVisible();
    expect(requests).toEqual(['manifest wipe=true', ...files]);
  });

  test('nothing is wiped while a file cannot be read', async ({ page }) => {
    const requests = await server(page);
    await open(page, project([node('1', 1, 0, { audioFile: 'music/lost.mp3', audioFileLength: 5 })], { projectIcon: 'icons/star.png' }));
    await openDialog(page, { wipe: true });
    await page.getByRole('button', { name: 'Wipe and publish' }).click();
    await expect(page.getByText("music/lost.mp3: can't be read")).toBeVisible();
    expect(requests).toEqual([]);
    await page.getByRole('button', { name: 'Publish without them' }).click();
    await expect(page.getByText('1 of 2 files did not reach the server')).toBeVisible();
    expect(requests).toEqual(['manifest wipe=true', 'icons/star.png']);
  });

  test('files that failed can be sent again on their own', async ({ page }) => {
    let refuses = true;
    const requests = await server(page, (route, name) =>
      route.fulfill(refuses && name.startsWith('overlays/') ? { status: 413, body: 'too large' } : { body: 'OK' }));
    await open(page, withMedia());
    await openDialog(page, { wipe: false });
    await expect(page.getByText('1 of 3 files did not reach the server')).toBeVisible();
    await expect(page.getByText('overlays/yellow-poloroid-frame.png: upload failed (HTTP 413)')).toBeVisible();
    refuses = false;
    requests.length = 0;
    await page.getByRole('button', { name: 'Retry failed files' }).click();
    await expect(page.getByText('Success! Project successfully published.')).toBeVisible();
    expect(requests).toEqual(['overlays/yellow-poloroid-frame.png']);
  });

  test('files from the media folder are uploaded', async ({ page }) => {
    const requests = await server(page);
    await provideFolder(page, { 'intro.wav': wav(1) });
    await open(page, project([node('1', 1, 0, { audioFile: 'music/intro.wav', audioFileLength: 1 })], { projectIcon: '' }));
    await selectNode(page, 'Card 1');
    await page.getByRole('button', { name: 'Choose media folder' }).click();
    await expect(audioPicker(page)).toHaveValue('local:intro.wav');
    await openDialog(page, { wipe: false });
    await expect(page.getByText('Success! Project successfully published.')).toBeVisible();
    expect(requests).toEqual(['manifest wipe=false', 'music/intro.wav']);
  });
});

test('signing in needs the server', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('weave_user_session', JSON.stringify({ email: 'a', apiKey: 'WEAVE-MOCK-TOKEN' })));
  await page.goto('/');
  await page.locator('input[type="email"]').fill('tester@example.com');
  await page.locator('input[type="password"]').fill('WeaveRules2026!');
  await page.keyboard.press('Enter');
  await expect(page.getByText(/authentication server is unreachable/)).toBeVisible();
});
