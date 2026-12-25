import type { Page } from '@playwright/test';
import {
  addNodeAt, allNodes, card, clickCanvas, dragCard, expect, exportProject, goToWelcome, nameField, node, open, openFile, openSample, project, redo,
  saved, savedNode, selectNode, startNewProject, test, undo, welcomeGone, welcomeTile,
} from './helpers';

const tab = (page: Page, name: 'Audio' | 'Display' | 'Routing') => page.getByRole('button', { name, exact: true }).click();

test.describe('undo', () => {
  test('dragging a node keeps the routing of the nodes that point at it, and can be undone', async ({ page }) => {
    await openSample(page);
    const before = await savedNode(page, '2');
    expect(before.routingConfig.buttons.map((b: any) => b.nextNodeId)).toContain('4');
    await dragCard(page, 'The Baker', 1, 0);
    await expect.poll(async () => (await savedNode(page, '4')).columnIndex).toBe(3);
    const after = await savedNode(page, '2');
    expect(after.routingType).toBe('Buttons');
    expect(after.routingConfig.buttons).toEqual(
      before.routingConfig.buttons.map((b: any) => (b.nextNodeId === '4' ? { ...b, nextNodeId: '' } : b)));
    await undo(page);
    await expect.poll(() => savedNode(page, '2')).toEqual(before);
    expect((await savedNode(page, '4')).columnIndex).toBe(2);
  });

  test('a rename finished by clicking the canvas can be undone', async ({ page }) => {
    await openSample(page);
    await selectNode(page, 'Awakening');
    await nameField(page).fill('A New Dawn');
    await clickCanvas(page);
    await undo(page);
    await expect(card(page, 'Awakening')).toBeVisible();
  });

  test('a rename finished by closing the scene settings with Escape is its own undo step', async ({ page }) => {
    await openSample(page);
    await page.getByRole('button', { name: /The Ordinary World/i }).first().click();
    await page.getByText('World Hierarchy').waitFor();
    const row = page.locator('.group\\/scene', { hasText: 'The Ordinary World' });
    await row.hover();
    await row.getByRole('button').last().click();
    const name = page.getByText('Label', { exact: true }).locator('xpath=following::input[1]');
    await name.fill('Home');
    await page.keyboard.press('Escape');
    await expect(page.getByText('Scene Settings')).toHaveCount(0);
    const sceneNames = async () => (await saved(page)).acts.flatMap((act: any) => act.scenes).map((scene: any) => scene.name);
    await expect.poll(sceneNames).toContain('Home');
    await page.keyboard.press('Control+h');
    await expect(page.getByText(/Name changed/)).toBeVisible();
    await page.keyboard.press('Escape');
    await undo(page);
    await expect.poll(sceneNames).toContain('The Ordinary World');
  });

  test('undo while typing leaves other changes alone', async ({ page }) => {
    await openSample(page);
    await selectNode(page, 'The Baker');
    await page.keyboard.press('Delete');
    await selectNode(page, 'Awakening');
    await nameField(page).press('End');
    await page.keyboard.type('!');
    await undo(page);
    await expect(card(page, 'The Baker')).toHaveCount(0);
  });

  test('inserting a step is one undo step of its own', async ({ page }) => {
    await open(page, project([node('1', 1, 0), node('2', 2, 0)]));
    await selectNode(page, 'Card 2');
    await page.keyboard.press('Delete');
    await page.getByTitle(/insert.*step/i).first().click({ force: true });
    await expect.poll(async () => (await saved(page)).nodes.length).toBe(2);
    await undo(page);
    await expect.poll(async () => (await saved(page)).nodes.map((n: any) => n.id)).toEqual(['1']);
  });

  test('project settings can be undone', async ({ page }) => {
    await openSample(page);
    await clickCanvas(page);
    await page.keyboard.press('Control+p');
    await page.locator('input[value="ADVENTURE123"]').fill('CHANGED');
    await page.getByRole('button', { name: /^save|apply/i }).last().click();
    await expect.poll(async () => (await saved(page)).projectAccessCode).toBe('CHANGED');
    await undo(page);
    await expect.poll(async () => (await saved(page)).projectAccessCode).toBe('ADVENTURE123');
  });

  test('does not bring back the previous project', async ({ page }) => {
    await openSample(page);
    await selectNode(page, 'The Baker');
    await page.keyboard.press('Delete');
    await goToWelcome(page, { expectPrompt: true });
    await welcomeTile(page, 'New').click();
    await page.getByRole('button', { name: 'Proceed Anyway' }).click({ timeout: 2000 }).catch(() => {});
    await page.getByText('Group Experience', { exact: true }).click();
    await expect.poll(async () => (await saved(page)).projectName).toBe('Untitled Project');
    await undo(page);
    await page.waitForTimeout(300);
    expect(await saved(page)).toMatchObject({ projectName: 'Untitled Project', nodes: [] });
  });
});

test.describe('opening and restoring', () => {
  test('nodes added after a restore get ids of their own', async ({ page }) => {
    await openSample(page);
    await goToWelcome(page, { expectPrompt: false });
    await welcomeTile(page, 'Restore').click();
    await expect(card(page, 'Awakening')).toBeVisible();
    await welcomeGone(page);
    await addNodeAt(page, 3, 4);
    await expect.poll(async () => (await saved(page)).nodes.length).toBe(55);
    const ids = (await saved(page)).nodes.map((n: any) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('a new project takes no settings from the one before', async ({ page }) => {
    await open(page, project([node('1', 1, 0)], {
      projectSurveyUrl: 'https://survey.example.test', projectEnableVideoFeedback: true, projectTimezone: 'Asia/Tokyo',
    }));
    await goToWelcome(page, { expectPrompt: false });
    await startNewProject(page);
    await expect.poll(async () => (await saved(page)).projectName).toBe('Untitled Project');
    expect(await saved(page)).toMatchObject({
      projectSurveyUrl: '', projectEnableVideoFeedback: false, projectTimezone: 'America/New_York',
    });
  });

  test('a file opens on a scene that exists, so new nodes reach the export', async ({ page }) => {
    const acts = [
      { id: 'act-1', name: 'One', scenes: [{ id: 'scene-900', name: 'First', nodes: [node('1', 1, 0, { sceneId: 'scene-900' })] }] },
      { id: 'act-2', name: 'Two', scenes: [{ id: 'scene-999', name: 'Second', nodes: [node('2', 1, 0, { sceneId: 'scene-999' })] }] },
    ];
    await open(page, { ...project([]), acts, selectedActId: 'act-2' }, 'Card 2');
    await addNodeAt(page, 2, 0);
    await clickCanvas(page);
    expect(allNodes(await exportProject(page)).map((n) => n.sceneId).sort()).toEqual(['scene-900', 'scene-999', 'scene-999']);
  });

  test('unexported work is not replaced without asking, even after a reload', async ({ page }) => {
    await openSample(page);
    await selectNode(page, 'Awakening');
    await nameField(page).fill('A New Dawn');
    await nameField(page).blur();
    await page.reload();
    await expect(card(page, 'A New Dawn')).toBeVisible();
    await goToWelcome(page, { expectPrompt: true });
    await welcomeTile(page, 'Sample').click();
    await expect(page.getByText(/gone for good/)).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).last().click();
    expect((await savedNode(page, '1')).title).toBe('A New Dawn');
    await welcomeTile(page, 'Sample').click();
    await page.getByRole('button', { name: 'Proceed Anyway' }).click();
    await expect(card(page, 'Awakening')).toBeVisible();
  });

  test('a damaged backup does not blank the page', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('weave_editor_session_active', 'true');
      localStorage.setItem('backup_weave_project', JSON.stringify({ acts: [{ id: 'act-1', name: 'A' }], nodes: [{ id: '1' }] }));
    });
    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();
  });
});

test.describe('selection and routes', () => {
  test('delete removes the node that was just added', async ({ page }) => {
    await openSample(page);
    await selectNode(page, 'Village Market');
    await addNodeAt(page, 3, 4);
    await expect(nameField(page)).toHaveValue('New Event Node');
    await page.keyboard.press('Delete');
    await expect.poll(async () => (await saved(page)).nodes.length).toBe(54);
    await expect(card(page, 'Village Market')).toBeVisible();
  });

  test('deleting a node clears the routes to it', async ({ page }) => {
    await open(page, project([node('1', 1, 0, { routingConfig: { assignedNodeId: '2' } }), node('2', 2, 0)]));
    await selectNode(page, 'Card 2');
    await page.keyboard.press('Delete');
    await expect.poll(async () => (await savedNode(page, '1')).routingConfig.assignedNodeId).toBe('');
  });

  test('cut and paste keeps every kind of route working', async ({ page }) => {
    await open(page, project([
      node('1', 1, 0, { routingConfig: { assignedNodeId: '2' } }),
      node('2', 2, 0, { routingType: 'Geofence', routingConfig: { geofenceId: 'gf-village', geofenceInsideNodeId: '3' } }),
      node('3', 3, 0),
    ]));
    const before = (await saved(page)).nodes;
    await selectNode(page, 'Card 2');
    await card(page, 'Card 3').click({ modifiers: ['Shift'] });
    await page.keyboard.press('Control+x');
    await expect.poll(async () => (await saved(page)).nodes.length).toBe(1);
    await page.mouse.move(32 + 320 + 160, 136 + 2 * 140 + 70);
    // The canvas marks the slot under the mouse; that is where a paste goes.
    await expect(page.locator('div[style*="dashed"][style*="top: 312px"]')).toBeVisible();
    await page.keyboard.press('Control+v');
    await expect.poll(async () => (await saved(page)).nodes.length).toBe(3);
    const after = Object.fromEntries((await saved(page)).nodes.map((n: any) => [n.id, n]));
    expect(before.map((n: any) => after[n.id]?.routingConfig)).toEqual(before.map((n: any) => n.routingConfig));
    expect([after['2'].slotIndex, after['3'].slotIndex]).toEqual([2, 2]);
  });

  test('Next Scene can be chosen on the last step of a Group project', async ({ page }) => {
    const file = project([node('1', 1, 0)]);
    file.acts[0].scenes.push({ id: 'scene-1-2', name: 'Later', nodes: [] });
    await open(page, file);
    await selectNode(page, 'Card 1');
    await tab(page, 'Routing');
    const target = page.locator('select', { has: page.locator('option[value="next-scene"]') });
    await expect(target).toHaveValue('');
    await target.selectOption('next-scene');
    await expect.poll(async () => (await savedNode(page, '1')).routingConfig.assignedNodeId).toBe('next-scene');
  });
});

test.describe('files', () => {
  const chooseCustom = (page: Page, index: number) =>
    page.locator('select', { has: page.locator('option[value="custom"]') }).nth(index).selectOption('custom');

  test('a local file goes to the language it was chosen for', async ({ page }) => {
    await open(page, project([node('1', 1, 0)], { projectLanguages: ['en-US', 'es-419'], projectCCEnabled: true }));
    await selectNode(page, 'Card 1');
    const pickers = page.locator('select', { has: page.locator('option[value="custom"]') });
    await expect(pickers).toHaveCount(4);
    for (const index of [0, 2]) await chooseCustom(page, index);
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: /select local file/i }).first().click();
    await (await chooser).setFiles({ name: 'hello.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('x') });
    await expect.poll(async () => (await savedNode(page, '1')).audioFiles).toEqual({ 'en-US': 'music/hello.mp3' });
  });

  test('a local caption file can be chosen', async ({ page }) => {
    await open(page, project([node('1', 1, 0)], { projectCCEnabled: true }));
    await selectNode(page, 'Card 1');
    await chooseCustom(page, 1);
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: /select local file/i }).click();
    await (await chooser).setFiles({ name: 'hello.vtt', mimeType: 'text/vtt', buffer: Buffer.from('WEBVTT') });
    await expect.poll(async () => (await savedNode(page, '1')).audioVttFile).toBe('vocals/hello.vtt');
  });

  test('a file name in a project cannot run code', async ({ page }) => {
    const audioFile = 'music/funky-loop.wav?"><img src=x onerror="window.injected=true">';
    await open(page, project([node('1', 1, 0, { audioFile, audioFileLength: 8 })]));
    await selectNode(page, 'Card 1');
    await expect(page.locator('wave-audio-path-player')).toBeAttached();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => (window as any).injected)).toBeUndefined();
  });
});

test('a full browser storage shows a warning instead of a blank page', async ({ page }) => {
  await openSample(page);
  await selectNode(page, 'Awakening');
  await page.evaluate(() => {
    let filler = 'x'.repeat(1024 * 1024);
    while (filler.length > 0) {
      try {
        localStorage.setItem(`filler-${Math.random()}`, filler);
      } catch {
        filler = filler.slice(0, Math.floor(filler.length / 2));
      }
    }
  });
  await nameField(page).fill('A considerably longer name than there is room for');
  await expect(card(page, 'A considerably longer name')).toBeVisible();
  await expect(page.getByText(/could not back up your latest changes/)).toBeVisible();
  await page.locator('header img, header svg').first().click();
  await expect(page.getByRole('button', { name: 'Proceed Anyway' })).toBeVisible();
  await expect(page.getByText(/could not back up your latest changes/)).toHaveCount(2);
  await expect(page.getByText(/choose Restore/)).toHaveCount(0);
});

test('the interface language can be changed and is remembered', async ({ page }) => {
  await openSample(page);
  const language = page.locator('select', { has: page.locator('option[value="ja"]') });
  await page.locator('header').getByText('TU', { exact: true }).first().hover();
  await expect(page.getByRole('button', { name: 'Admin' })).toBeVisible();
  await expect(language).toBeVisible();
  await language.selectOption('es');
  await expect(page.getByText('Nombre del nodo', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByText('Nombre del nodo', { exact: true })).toBeVisible();
});

test('dragging follows the pointer in a right-to-left language', async ({ page }) => {
  await open(page, project([node('1', 1, 0), node('2', 2, 0)]));
  await page.evaluate(() => localStorage.setItem('weave_language', 'ar'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await dragCard(page, 'Card 2', 0, 0);
  await page.waitForTimeout(300);
  expect((await savedNode(page, '2')).columnIndex).toBe(1);
  // Steps run from right to left.
  await dragCard(page, 'Card 2', -1, 1);
  await expect.poll(async () => { const { columnIndex, slotIndex } = await savedNode(page, '2'); return [columnIndex, slotIndex]; }).toEqual([2, 1]);
  // The menu of step 1, which is at the window's edge, stays in view.
  await card(page, 'Card 1').click({ button: 'right', position: { x: 150, y: 50 } });
  const menu = page.locator('div.fixed.min-w-\\[160px\\]');
  await expect(menu).toBeVisible();
  const { x, width } = (await menu.boundingBox())!;
  expect(x).toBeGreaterThanOrEqual(0);
  expect(x + width).toBeLessThanOrEqual(page.viewportSize()!.width);
});
