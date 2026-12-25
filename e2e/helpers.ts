import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test as base, type Page } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** A fresh copy of the published sample project, as a user would open it from disk. */
export const sampleFile = (): any =>
  JSON.parse(fs.readFileSync(path.join(root, 'public', 'sample-data.json'), 'utf8'));

export const STUB_USER = {
  email: 'tester@example.test',
  firstName: 'Test',
  lastName: 'User',
  role: 'Owner',
  apiKey: 'stub-key',
  organization: { id: 'org', name: 'Org', domain: 'example.test', status: 'Active' },
};

type Fixtures = { signedIn: boolean; audio: boolean; normalProfile: boolean; pageErrors: string[] };

/**
 * Every test starts signed in with a stub user, cannot reach any host but the
 * local preview server, and fails if the page throws an uncaught error. Audio
 * downloads are cut off unless a test asks for them: the sample project decodes
 * one copy per node, which would dominate the run.
 */
export const test = base.extend<Fixtures>({
  signedIn: [true, { option: true }],
  audio: [false, { option: true }],
  /**
   * Playwright's pages work like private windows. There, Chromium 153 can crash when a stored folder
   * handle is read after a reload, as it does on GitHub's runners. A normal profile doesn't have that problem.
   */
  normalProfile: [false, { option: true }],
  context: async ({ context, normalProfile, playwright, viewport, locale, baseURL }, use, testInfo) => {
    if (!normalProfile) return use(context);
    const profile = await playwright.chromium.launchPersistentContext(testInfo.outputPath('profile'), { viewport, locale, baseURL });
    await use(profile);
    await profile.close();
  },
  pageErrors: async ({}, use) => {
    await use([]);
  },
  page: async ({ page, signedIn, audio, pageErrors }, use) => {
    await page.context().route(
      (url) => !['127.0.0.1', 'localhost'].includes(url.hostname) && url.protocol.startsWith('http'),
      (route) => route.abort(),
    );
    // The preview server forwards this path to the live service, like the dev server does.
    await page.route('**/api/desktop/**', (route) => route.abort());
    if (!audio) {
      await page.route(/\.(wav|mp3)$/, (route) => (route.request().method() === 'GET' ? route.abort() : route.fallback()));
    }
    if (signedIn) {
      await page.addInitScript((user) => {
        if (!localStorage.getItem('weave_user_session')) {
          localStorage.setItem('weave_user_session', JSON.stringify(user));
        }
      }, STUB_USER);
    }
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await use(page);
    expect(pageErrors, 'uncaught errors in the page').toEqual([]);
  },
});

export { expect };

/** The project as the editor autosaves it. */
export const saved = (page: Page): Promise<any> =>
  page.evaluate(() => JSON.parse(localStorage.getItem('backup_weave_project') || 'null'));

export const savedNode = async (page: Page, id: string): Promise<any> =>
  (await saved(page))?.nodes.find((node: any) => node.id === id);

export const welcomeTile = (page: Page, name: 'Sample' | 'Open' | 'New' | 'Restore') =>
  page.getByText(name, { exact: true }).locator('..');

/** The welcome screen fades out over the canvas and catches clicks until it is gone. */
export const welcomeGone = (page: Page) => expect(page.getByText('Get started with Weave Editor')).toHaveCount(0);

export const openSample = async (page: Page) => {
  await page.goto('/');
  await welcomeTile(page, 'Sample').click();
  await expect(card(page, 'Awakening')).toBeVisible();
  await welcomeGone(page);
};

export const startNewProject = async (page: Page, type: 'Group' | 'Individual' = 'Group') => {
  await welcomeTile(page, 'New').click();
  await page.getByText(`${type} Experience`, { exact: true }).click();
  await expect(page.getByText('Choose Project Type')).toHaveCount(0);
};

/** Opens a project file through the welcome screen's own "Open" tile. */
export const openFile = async (page: Page, project: unknown) => {
  const chooser = page.waitForEvent('filechooser');
  await welcomeTile(page, 'Open').click();
  await (await chooser).setFiles({
    name: 'project.json',
    mimeType: 'application/json',
    buffer: Buffer.from(typeof project === 'string' ? project : JSON.stringify(project)),
  });
};

/** Goes back to the welcome screen by clicking the logo, accepting the unsaved-changes prompt if it appears. */
export const goToWelcome = async (page: Page, { expectPrompt }: { expectPrompt: boolean }) => {
  await page.locator('header').getByText(/^\s*weave editor\s*$/i).click();
  const proceed = page.getByRole('button', { name: 'Proceed Anyway' });
  if (expectPrompt) await proceed.click();
  await expect(page.getByText('Get started with Weave Editor')).toBeVisible();
};

export const card = (page: Page, title: string) => page.locator('.node-card', { hasText: title }).first();

export const selectNode = async (page: Page, title: string) => {
  await card(page, title).click();
  await expect(nameField(page)).toHaveValue(title);
};

export const nameField = (page: Page) =>
  page.getByText('Node Name', { exact: true }).locator('xpath=following::input[1]');

/** Drags a card by whole steps and slots. The editor starts a drag after half a second of holding. */
export const dragCard = async (page: Page, title: string, steps: number, slots: number) => {
  const box = (await card(page, title).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(600);
  await page.mouse.move(x + steps * 160, y + slots * 70, { steps: 5 });
  await page.mouse.move(x + steps * 320, y + slots * 140, { steps: 5 });
  await page.mouse.up();
};

const STEP_LEFT = 32;
const FIRST_SLOT_TOP = 136;

/** Right-clicks an empty cell of the canvas and adds a node there. */
export const addNodeAt = async (page: Page, step: number, slot: number) => {
  await page.mouse.click(STEP_LEFT + (step - 1) * 320 + 160, FIRST_SLOT_TOP + slot * 140 + 70, { button: 'right' });
  await page.getByRole('button', { name: /add node to step/i }).click();
};

export const undo = (page: Page) => page.keyboard.press('Control+z');
export const redo = (page: Page) => page.keyboard.press('Control+Shift+z');

/** Clicks the empty canvas, which moves focus out of any field. */
export const clickCanvas = (page: Page) => page.mouse.click(160, 860);

/** Exports with the keyboard shortcut and returns the parsed file. */
export const exportProject = async (page: Page): Promise<any> => {
  const download = page.waitForEvent('download');
  await page.keyboard.press('Control+e');
  return JSON.parse(fs.readFileSync(await (await download).path(), 'utf8'));
};

export const allNodes = (file: any): any[] =>
  file.acts.flatMap((act: any) => act.scenes.flatMap((scene: any) => scene.nodes ?? []));

/** A node for a small test project; steps and slots count from 1 and 0, as on screen. */
export const node = (id: string, step: number, slot: number, rest = {}) => ({
  id, sceneId: 'scene-1-1', code: id, title: `Card ${id}`, description: 'x', columnIndex: step - 1, slotIndex: slot,
  timecode: 0, duration: 0, status: 'IDLE', audioFile: 'None', audioFileLength: 0, audioHold: 0, backgroundVolume: 100,
  routingType: 'Assign Node', routingConfig: {}, ...rest,
});
/** A Group project with one scene and, unless given, no languages. */
export const project = (nodes: any[], rest = {}) => {
  const file = sampleFile();
  return {
    ...file, projectId: 'project-b', projectName: 'Project B', projectLanguages: [], projectSurveyUrl: '', projectEnableVideoFeedback: false, selectedActId: 'act-1',
    acts: [{ id: 'act-1', name: 'Act', scenes: [{ id: 'scene-1-1', name: 'Scene', nodes }] }], ...rest,
  };
};
export const open = async (page: Page, file: unknown, firstCard = 'Card 1') => {
  await page.goto('/');
  await openFile(page, file);
  await expect(card(page, firstCard)).toBeVisible();
  await welcomeGone(page);
};
