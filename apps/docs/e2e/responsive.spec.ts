import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Browser, type Page } from '@playwright/test';

// Larguras pedidas: celular pequeno (320), iPhone (375), tablet (768), notebook (1280), Full HD (1920) e 4K (3840).
const WIDTHS = [320, 375, 768, 1280, 1920, 3840] as const;
// (2560 também é coberto no teste de zoom abaixo)
const THEMES = ['somar', 'pista', 'prateleira'] as const;
const MODES = ['light', 'dark'] as const;
// Screenshots: uma combinação de tema por largura pra não pesar (todas as larguras, os três temas e os dois modos aparecem).
const SHOT = new Set(['somar-light', 'pista-dark', 'prateleira-light']);
const SHOTS_DIR = path.resolve('screenshots');

async function open(browser: Browser, w: number, q: string) {
  const touch = w < 1024;
  const ctx = await browser.newContext({ viewport: { width: w, height: touch ? 800 : 1000 }, hasTouch: touch, isMobile: touch && w < 768, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`/?${q}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.g-story');
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(300);
  return { ctx, page };
}

/** Roda na página: o que estoura a tela, alvos de toque pequenos, letra miúda, linha comprida demais. */
function audit(page: Page, opts: { touch: boolean }) {
  return page.evaluate(({ touch }) => {
    // Com zoom (2K/4K) o getBoundingClientRect vem em px da tela; clientWidth/scrollWidth em px do CSS. Compara cada par na mesma unidade.
    const vw = document.documentElement.getBoundingClientRect().width;
    const zoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const where = (e: Element) => `${e.tagName.toLowerCase()}${e.classList.length ? '.' + [...e.classList].join('.') : ''} em #${(e.closest('section[id]') as HTMLElement | null)?.id ?? '?'}`;
    const clipped = (e: Element) => { for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return a; return null; };
    const hidden = (e: Element) => !!e.closest('.ui-sr-only, [aria-hidden="true"], [hidden]');
    const over: string[] = [], small: string[] = [], tiny: string[] = [], long: string[] = [];
    for (const e of document.querySelectorAll('body *')) {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.position === 'fixed' || hidden(e)) continue;
      // 1. nada passa da largura da tela (a não ser dentro de algo que rola de lado e que cabe na tela)
      if (r.right > vw + 1 || r.left < -1) { const a = clipped(e); if (!a || a.getBoundingClientRect().right > vw + 1 || a.getBoundingClientRect().left < -1) over.push(where(e)); }
      // 2. em tela de toque, tudo que se toca tem 44 × 44 (conta o rótulo em volta e a área do ::before/::after)
      if (touch && e.matches('button, a[href], input:not([type=hidden]), select, textarea, [role=checkbox], [role=switch], [role=radio], [role=tab], [role=slider]') && e.getAttribute('tabindex') !== '-1' && !e.closest('.g-name')) {
        let w = r.width, h = r.height;
        const wrap = e.closest('label, .ui-choice, .ui-radio');
        if (wrap) { const lr = wrap.getBoundingClientRect(); w = Math.max(w, lr.width); h = Math.max(h, lr.height); }
        for (const pe of ['::before', '::after']) {
          const ps = getComputedStyle(e, pe);
          if (ps.content !== 'none' && ps.position === 'absolute') {
            const px = (v: string) => (v.endsWith('px') ? parseFloat(v) : 0);
            // o pseudo-elemento absoluto se mede pelo bloco que o contém: o próprio elemento ou o primeiro ancestral posicionado
            let host: Element = e;
            if (getComputedStyle(e).position === 'static') { for (let a = e.parentElement; a; a = a.parentElement) if (getComputedStyle(a).position !== 'static') { host = a; break; } }
            const hr = host.getBoundingClientRect();
            w = Math.max(w, hr.width - px(ps.left) - px(ps.right)); h = Math.max(h, hr.height - px(ps.top) - px(ps.bottom));
          }
        }
        const inlineLink = e.tagName === 'A' && !!e.closest('p');
        if (!inlineLink && (w < 43.5 || h < 43.5)) small.push(`${where(e)} ${Math.round(w)}×${Math.round(h)}`);
      }
      const ownText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      // 3. letra nunca abaixo de 11px
      if (ownText && parseFloat(cs.fontSize) < 11) tiny.push(`${where(e)} ${cs.fontSize}`);
      // 4. parágrafo e descrição com no máximo ~90 caracteres por linha (≈ 46em) em tela larga
      if (ownText && e.matches('p, [class*="__desc"], [class*="__text"]') && (e.textContent ?? '').length > 120 && r.width / (parseFloat(cs.fontSize) * zoom) > 46) long.push(`${where(e)} ${Math.round(r.width / (parseFloat(cs.fontSize) * zoom))}em`);
    }
    const uniq = (a: string[]) => [...new Set(a)];
    return { vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth, zoom, over: uniq(over), small: uniq(small), tiny: uniq(tiny), long: uniq(long) };
  }, opts);
}

for (const w of WIDTHS) {
  for (const app of THEMES) {
    for (const mode of MODES) {
      test(`${w}px · ${app} · ${mode}: componentes cabem na tela, toque ≥ 44px, letra ≥ 11px`, async ({ browser }) => {
        const touch = w < 1024;
        const { ctx, page } = await open(browser, w, `bare=1&app=${app}&mode=${mode}`);
        const r = await audit(page, { touch });
        expect.soft(r.over, 'elementos que passam da largura da tela').toEqual([]);
        expect.soft(r.sw, 'a página não rola de lado').toBeLessThanOrEqual(r.vw);
        expect.soft(r.small, 'alvos de toque menores que 44px').toEqual([]);
        expect.soft(r.tiny, 'texto menor que 11px').toEqual([]);
        if (w >= 1920) expect.soft(r.long, 'linhas de texto compridas demais').toEqual([]);
        if (SHOT.has(`${app}-${mode}`) || process.env.ALL_SHOTS) {
          const dir = path.join(SHOTS_DIR, String(w), `${app}-${mode}`);
          fs.mkdirSync(dir, { recursive: true });
          const ids = await page.$$eval('.g-story', (els) => els.map((e) => e.id));
          for (const [i, id] of ids.entries()) await page.locator(`#${id}`).screenshot({ path: path.join(dir, `${String(i).padStart(2, '0')}-${id}.jpg`), type: 'jpeg', quality: 70 });
        }
        await ctx.close();
      });
    }
  }
}

test.describe('layout', () => {
  test('a prévia (com cabeçalho e menu) não rola de lado em nenhuma largura', async ({ browser }) => {
    for (const w of WIDTHS) {
      const { ctx, page } = await open(browser, w, 'app=pista&mode=light');
      const r = await audit(page, { touch: w < 1024 });
      expect.soft(r.sw, `${w}px`).toBeLessThanOrEqual(r.vw);
      expect.soft(r.over, `${w}px`).toEqual([]);
      await ctx.close();
    }
  });

  test('2K e 4K: a página cresce por zoom (1,5x e 2x), o conteúdo fica centralizado e nada estoura', async ({ browser }) => {
    for (const [w, z] of [[1920, 1], [2560, 1.5], [3840, 2]] as const) {
      const { ctx, page } = await open(browser, w, 'bare=1&app=somar&mode=light');
      expect(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).zoom) || 1), `${w}px`).toBe(z);
      const box = (await page.locator('#layout-responsivo-pagina-completa-container-grid-pageheader main.ui-container').boundingBox())!;
      // 1440 de conteúdo (3xl em diante) + 2 × 64 de margem, vezes o zoom
      expect(box.width, `${w}px`).toBeLessThanOrEqual((1440 + 2 * 64) * z + 2);
      expect(Math.abs(box.x + box.width / 2 - w / 2), `${w}px centralizado`).toBeLessThan(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${w}px sem rolar de lado`).toBe(true);
      await ctx.close();
    }
  });

  test('prévia dos tokens: não rola de lado e mostra a linha do breakpoint atual, em todas as larguras', async ({ browser }) => {
    for (const w of [...WIDTHS, 2560]) {
      const touch = w < 1024;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, hasTouch: touch, isMobile: touch && w < 768 });
      const page = await ctx.newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('/tokens/', { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#bps div');
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${w}px sem rolar de lado`).toBe(true);
      expect.soft(await page.locator('#bps [data-on]').count(), `${w}px`).toBe(1);
      expect.soft(errors, `${w}px sem erro de JS`).toEqual([]);
      await ctx.close();
    }
  });

  test('data-zoom="off" no <html> desliga o zoom', async ({ browser }) => {
    const { ctx, page } = await open(browser, 3840, 'bare=1&app=somar&mode=light');
    await page.evaluate(() => document.documentElement.setAttribute('data-zoom', 'off'));
    expect(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).zoom) || 1)).toBe(1);
    await ctx.close();
  });

  test('celular: tabela vira cartões e grade fica em uma coluna; desktop: tabela', async ({ browser }) => {
    for (const [w, stacked] of [[375, true], [1920, false]] as const) {
      const { ctx, page } = await open(browser, w, 'bare=1&app=somar&mode=light');
      const story = page.locator('#layout-responsivo-pagina-completa-container-grid-pageheader');
      const disp = await story.locator('table.ui-tx tbody tr').first().evaluate((e) => getComputedStyle(e).display);
      expect(disp, `${w}px`).toBe(stacked ? 'grid' : 'table-row');
      const cols = await story.locator('.ui-grid').first().evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length);
      expect(cols, `${w}px`).toBe(stacked ? 1 : 4);
      await ctx.close();
    }
  });

  test('abas que rolam: a atual fica à vista e a borda indica que tem mais', async ({ browser }) => {
    const { ctx, page } = await open(browser, 320, 'bare=1&app=prateleira&mode=light');
    const list = page.locator('#layout-responsivo-abas-que-rolam-de-lado [role=tablist]').first();
    const lr = (await list.boundingBox())!;
    const ar = (await list.locator('[data-state=active]').boundingBox())!;
    expect(ar.x).toBeGreaterThanOrEqual(lr.x - 1);
    expect(ar.x + ar.width).toBeLessThanOrEqual(lr.x + lr.width + 1);
    expect(await list.getAttribute('data-scroll-start')).not.toBeNull();
    // trocar pra primeira aba rola de volta pro começo
    await list.locator('[role=tab]').first().click();
    await expect.poll(() => list.evaluate((e) => e.scrollLeft)).toBeLessThan(2);
    await expect.poll(() => list.getAttribute('data-scroll-start')).toBeNull();
    expect(await list.getAttribute('data-scroll-end')).not.toBeNull();
    await ctx.close();
  });

  test('tela de toque: campo com letra de pelo menos 16px (sem zoom no iPhone), inclusive no Prateleira', async ({ browser }) => {
    const { ctx, page } = await open(browser, 375, 'bare=1&app=prateleira&mode=light');
    const sizes = await page.locator('.ui-input').evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
    await ctx.close();
  });
});
