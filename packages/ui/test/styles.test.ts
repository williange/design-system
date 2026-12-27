import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const req = createRequire(import.meta.url);
const css = fs.readFileSync(path.join(__dirname, '../src/styles.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const tokDir = path.dirname(req.resolve('@williange/tokens/css/all.css'));

describe('styles.css', () => {
  it('não tem nenhuma cor fixa (hex, rgb, hsl, oklch ou nome de cor)', () => {
    const literals = css.match(/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch|oklab|lab|lch)\(|(?<![-\w])(white|black|red|green|blue|gray|grey)(?![-\w])/gi) ?? [];
    expect(literals).toEqual([]);
  });

  it('toda var(--ds-*) usada existe nos três temas', () => {
    const used = [...new Set([...css.matchAll(/var\(--ds-([a-z0-9-]+)\)/g)].map((m) => m[1]))];
    expect(used.length).toBeGreaterThan(40);
    for (const theme of ['somar', 'pista', 'prateleira']) {
      const t = fs.readFileSync(path.join(tokDir, `${theme}.css`), 'utf8');
      const missing = used.filter((u) => !t.includes(`--ds-${u}:`));
      expect(missing, `${theme} sem: ${missing.join(', ')}`).toEqual([]);
    }
  });

  it('fica numa @layer pra o app sobrescrever sem !important', () => {
    expect(css.trim().startsWith('@layer theme, base, ds-ui, components, utilities;')).toBe(true);
    expect(css).toMatch(/@layer ds-ui \{/);
  });

  it('media query e @container só usam os breakpoints dos tokens (em rem)', async () => {
    const { breakpoints } = await import('@williange/tokens');
    const allowed = new Set(Object.values(breakpoints as Record<string, number>).map((px) => `${px / 16}rem`));
    const used = [...css.matchAll(/@(?:media|container)[^{]*?\(\s*(?:width|min-width|max-width)\s*(?:<|>|<=|>=|:)\s*([\d.]+[a-z]+)/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(5);
    expect(used.filter((u) => !allowed.has(u))).toEqual([]);
    expect(css).not.toMatch(/@media[^{]*\d+px/);
  });

  it('tela de toque: controles compactos sobem pra 44px', () => {
    const coarse = css.slice(css.indexOf('@media (pointer: coarse)'));
    for (const sel of ['.ui-btn--sm', '.ui-icon-btn', '.ui-toggle-group--sm .ui-toggle', '.ui-select__item', '.ui-slider__thumb::before']) expect(coarse).toContain(sel);
    expect(coarse).toMatch(/font-size: max\(1rem, var\(--ds-type-body-size\)\)/);
  });
});

