// Chromium layout and keyboard regressions against the actual built gallery.
// pnpm --filter @williange/docs gallery && pnpm --filter @williange/docs test:browser
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const dist = fileURLToPath(new URL('../gallery/dist/', import.meta.url));
const server = createServer(async (req, res) => {
  const filename = path.resolve(dist, '.' + new URL(req.url, 'http://localhost').pathname);
  const file = filename === dist.replace(/\/$/, '') ? path.join(dist, 'index.html') : filename;
  if (!file.startsWith(dist)) { res.writeHead(404).end(); return; }
  try {
    const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript' }[path.extname(file)];
    const content = await readFile(file);
    res.writeHead(200, { 'Content-Type': type ?? 'application/octet-stream' }).end(content);
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}),
  args: ['--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 320, height: 900 }, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const widths = [320, 390, 768, 1440, 3840];
const apps = ['somar', 'pista', 'prateleira', 'casal', 'casa'];
const modes = ['light', 'dark'];
const screenshots = process.env.DS_BROWSER_SCREENSHOTS;
if (screenshots) await mkdir(screenshots, { recursive: true });

const story = page.locator('.g-story').filter({ has: page.getByText('Rótulos longos em painel estreito', { exact: true }) });
const select = story.getByRole('combobox', { name: 'Categoria detalhada' });
const galleryLink = page.locator('.g-nav').getByRole('link', { name: 'Sites e painéis (0.3)' });
const visibleWidth = async (element) => element.evaluate((e) => e.scrollWidth <= e.clientWidth + 2);
const focusIs = async (element) => element.evaluate((e) => e === document.activeElement);

try {
  await page.goto(base);
  await story.waitFor();
  let combinations = 0;
  for (const width of widths) for (const app of apps) for (const mode of modes) {
    const context = `${width}px ${app} ${mode}`;
    await page.setViewportSize({ width, height: 900 });
    // Reload between combinations so previous chart renders do not accumulate.
    await page.reload();
    await story.waitFor();
    const appGroup = page.getByRole('group', { name: 'App', exact: true });
    await appGroup.getByRole('button', { name: app[0].toUpperCase() + app.slice(1), exact: true }).click();
    await page.getByRole('group', { name: 'Modo', exact: true }).getByRole('button', { name: mode === 'light' ? 'Claro' : 'Escuro' }).click();
    await page.waitForFunction(({ app, mode }) => document.documentElement.dataset.app === app && document.documentElement.dataset.theme === mode, { app, mode });
    await page.evaluate(() => document.fonts.ready);

    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - innerWidth,
      stories: [...document.querySelectorAll('.g-story .g-canvas')].filter((e) => e.scrollWidth > e.clientWidth + 2).map((e) => e.closest('.g-story').id),
    }));
    assert.ok(overflow.document <= 2, `document overflows: ${context}`);
    assert.deepEqual(overflow.stories, [], `canvas overflows: ${context}`);

    await galleryLink.click();
    await page.waitForFunction(() => {
      const destination = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      return destination && destination.getBoundingClientRect().top >= document.querySelector('.g-bar').getBoundingClientRect().bottom - 1;
    }, null, { timeout: 3000 });

    await story.locator('.g-name').evaluate((e) => e.scrollIntoView({ block: 'start' }));
    assert.ok(await visibleWidth(story.locator('.ui-rtable')), `table overflows: ${context}`);
    const labels = await story.locator('.ui-apptile__name, .ui-apptile__desc, .ui-apptile__status').evaluateAll((els) =>
      els.map((e) => ({ text: e.textContent, visible: e.clientWidth > 0 && e.scrollWidth <= e.clientWidth + 2 })),
    );
    assert.ok(labels.every((e) => e.visible), `clipped tile label: ${context} ${JSON.stringify(labels)}`);
    assert.equal(await select.locator('.ui-select__icon').evaluate((e) => Math.round(e.getBoundingClientRect().width)), 16, `Select icon squeezed: ${context}`);
    await select.focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('listbox');
    await menu.waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute('role') === 'option');
    const menuRect = await menu.boundingBox();
    assert.ok(menuRect.x >= -1 && menuRect.x + menuRect.width <= width + 1, `Select popup clipped: ${context}`);
    assert.ok(await visibleWidth(menu), `Select popup content clipped: ${context}`);
    await page.keyboard.press('End');
    await page.waitForFunction(() => document.activeElement?.textContent.includes('Serviços e manutenção'));
    await page.keyboard.press('Enter');
    await menu.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.classList.contains('ui-select'));
    assert.match(await select.textContent(), /Serviços e manutenção/, `Select keyboard did not select last option: ${context}`);
    assert.ok(await focusIs(select), `Select keyboard focus lost: ${context}`);
    if (screenshots && app === 'pista') {
      await story.locator('.g-name').evaluate((e) => e.scrollIntoView({ block: 'start' }));
      await page.screenshot({ path: path.join(screenshots, `labels-${width}-${mode}.png`) });
    }
    combinations++;
    if (mode === 'dark' && app === apps.at(-1)) console.log(`Layout: ${width}px passed all 10 theme/mode cases.`);
  }

  // Verify modal focus returns to the exact opener, even after changing photos.
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const grid of ['.ui-photogrid', '.ui-masonry']) {
      const opener = page.locator(`${grid} .ui-photo__btn`).nth(1);
      await opener.focus();
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog');
      await dialog.waitFor();
      await page.keyboard.press('ArrowRight');
      await dialog.getByRole('heading', { name: /Foto 3 de 6/ }).waitFor();
      if (grid === '.ui-photogrid') await page.keyboard.press('Escape');
      else await dialog.getByRole('button', { name: 'Fechar foto' }).click();
      await dialog.waitFor({ state: 'hidden' });
      await page.waitForFunction((selector) => document.activeElement === document.querySelectorAll(`${selector} .ui-photo__btn`)[1], grid);
      assert.ok(await focusIs(opener), `Lightbox focus lost: ${grid}, ${width}px`);
    }
    const drawer = page.locator('.ui-mobilenav__trigger').first();
    if (await drawer.isVisible()) {
      await drawer.focus();
      await page.keyboard.press('Enter');
      await page.getByRole('dialog', { name: 'Menu' }).waitFor();
      await page.keyboard.press('Escape');
      await page.getByRole('dialog', { name: 'Menu' }).waitFor({ state: 'hidden' });
      assert.ok(await focusIs(drawer), `mobile drawer focus lost: ${width}px`);
    }
    const tablist = page.getByRole('tablist', { name: 'Seções da casa' });
    const first = tablist.getByRole('tab', { name: 'Geral' });
    await first.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('.ui-btabs__trigger[aria-selected=true]')?.textContent.includes('Luzes'));
    assert.equal(await tablist.getByRole('tab', { name: /Luzes/ }).getAttribute('aria-selected'), 'true');
  }
  assert.deepEqual(errors, [], 'page errors');
  console.log(`Chromium: ${combinations} viewport/theme combinations and keyboard interactions at ${widths.length} widths passed.`);
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
