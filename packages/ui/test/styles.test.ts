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

  it('toda var(--ds-*) usada existe em todos os temas', () => {
    const used = [...new Set([...css.matchAll(/var\(--ds-([a-z0-9-]+)\)/g)].map((m) => m[1]))];
    expect(used.length).toBeGreaterThan(40);
    for (const theme of JSON.parse(fs.readFileSync(path.join(__dirname, '../../../ds.config.json'), 'utf8')).themes as string[]) {
      const t = fs.readFileSync(path.join(tokDir, `${theme}.css`), 'utf8');
      const missing = used.filter((u) => !t.includes(`--ds-${u}:`));
      expect(missing, `${theme} sem: ${missing.join(', ')}`).toEqual([]);
    }
  });

  it('fica numa @layer pra o app sobrescrever sem !important', () => {
    expect(css.trim().startsWith('@layer theme, base, ds-ui, components, utilities;')).toBe(true);
    expect(css).toMatch(/@layer ds-ui \{/);
  });

  it('mantém proteções contra sobreposição e corte em telas estreitas', () => {
    expect(css).toMatch(/\.ui-table-wrap\s*\{[^}]*position:\s*relative/);
    expect(css).toMatch(/\.ui-nav__list\s*>\s*li\s*\{[^}]*flex:\s*none/);
    expect(css).toMatch(/\.ui-progress__top\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(css).toMatch(/\.ui-progress__over\s*\{[^}]*white-space:\s*nowrap/);
    expect(css).toMatch(/\.ui-ticket__top\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(css).toMatch(/\.ui-ticket__tag\s*\{[^}]*flex:\s*none/);
    expect(css).toMatch(/\.ui-ticket__dash\s*\{[^}]*min-width:/);
    expect(css).toMatch(/\.ui-input-group__addon\s*\{[^}]*flex:\s*none/);
    expect(css).toMatch(/\.ui-kv__row\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(css).toMatch(/\.ui-kv--num\s+\.ui-kv__value\s*\{[^}]*white-space:\s*nowrap/);
    expect(css).toMatch(/\.ui-steps__text\s*\{[^}]*min-width:\s*0/);
    expect(css).toMatch(/@media\s*\(max-width:\s*480px\)\s*\{[^}]*\.ui-txlist__row/);
    expect(css).toMatch(/@media\s*\(max-width:\s*480px\)\s*\{[^}]*\.ui-steps--horizontal/);
  });
});
