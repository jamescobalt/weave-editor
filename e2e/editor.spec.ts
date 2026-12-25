import {
  addNodeAt, allNodes, card, expect, exportProject, goToWelcome, nameField, openFile, openSample, redo, sampleFile,
  saved, savedNode, selectNode, startNewProject, test, undo, welcomeTile,
} from './helpers';

test.describe('signing in', () => {
  test.use({ signedIn: false });

  test('the editor is behind the login screen', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByText('Get started with Weave Editor')).toHaveCount(0);
  });
});

test('the sample project opens with its nodes and an inspector', async ({ page }) => {
  await openSample(page);
  await selectNode(page, 'Village Market');
  await expect(page.getByText('Node ID: 102')).toBeVisible();
  expect((await saved(page)).nodes).toHaveLength(54);
});

test('a new project starts empty and takes nodes', async ({ page }) => {
  await page.goto('/');
  await startNewProject(page);
  await addNodeAt(page, 1, 0);
  await addNodeAt(page, 2, 0);
  await expect(page.locator('.node-card')).toHaveCount(2);
  expect((await saved(page)).nodes.map((node: any) => node.id)).toEqual(['1', '2']);
});

test('edits survive a reload', async ({ page }) => {
  await openSample(page);
  await selectNode(page, 'Awakening');
  await nameField(page).fill('A New Dawn');
  await page.reload();
  await expect(card(page, 'A New Dawn')).toBeVisible();
});

test('a renamed node can be undone and redone', async ({ page }) => {
  await openSample(page);
  await selectNode(page, 'Awakening');
  await nameField(page).fill('A New Dawn');
  await nameField(page).blur();
  await undo(page);
  await expect(card(page, 'Awakening')).toBeVisible();
  await redo(page);
  await expect(card(page, 'A New Dawn')).toBeVisible();
});

test('a deleted node can be undone', async ({ page }) => {
  await openSample(page);
  await selectNode(page, 'The Baker');
  await nameField(page).blur();
  await page.keyboard.press('Delete');
  await expect(card(page, 'The Baker')).toHaveCount(0);
  await undo(page);
  await expect(card(page, 'The Baker')).toBeVisible();
});

test('opening a file and exporting it again keeps its content', async ({ page }) => {
  const original = sampleFile();
  await page.goto('/');
  await openFile(page, original);
  await expect(card(page, 'Awakening')).toBeVisible();
  const exported = await exportProject(page);
  const changesOnEveryExport = { version: '', exportedAt: '', localProjectDirectory: '', acts: [] };
  const withoutPrelude = (file: any) => file.acts.filter((act: any) => act.id !== 'prelude');
  expect({ ...exported, ...changesOnEveryExport }).toEqual({ ...original, ...changesOnEveryExport });
  expect(withoutPrelude(exported).map((act: any) => [act.id, act.name, act.scenes.map((s: any) => s.id)]))
    .toEqual(withoutPrelude(original).map((act: any) => [act.id, act.name, act.scenes.map((s: any) => s.id)]));
  expect(allNodes(exported)).toEqual(allNodes(original));
});

test('a file that is not a project is refused', async ({ page }) => {
  await page.goto('/');
  await openFile(page, '{"hello": "world"}');
  await expect(page.getByText('Get started with Weave Editor')).toBeVisible();
  await expect(page.getByText('"hello"')).toBeVisible();
  expect(await saved(page)).toBeNull();
});

test('the last project can be restored from the welcome screen', async ({ page }) => {
  await openSample(page);
  await selectNode(page, 'Awakening');
  await nameField(page).fill('A New Dawn');
  await goToWelcome(page, { expectPrompt: true });
  await welcomeTile(page, 'Restore').click();
  await expect(card(page, 'A New Dawn')).toBeVisible();
  expect((await savedNode(page, '1')).title).toBe('A New Dawn');
});
