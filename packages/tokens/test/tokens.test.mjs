import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const pkg = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(pkg, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const cfg = JSON.parse(fs.readFileSync(path.join(pkg, '../../ds.config.json'), 'utf8'));

test('todo tema e modo tem exatamente as mesmas chaves', () => {
  const ref = Object.keys(json('dist/json/somar.light.json')).sort();
  for (const t of cfg.themes) for (const m of cfg.modes) assert.deepEqual(Object.keys(json(`dist/json/${t}.${m}.json`)).sort(), ref, `${t}.${m}`);
});

test('contraste: todos os pares atingem o mínimo (texto 4,5:1, gráfico e foco 3:1)', () => {
  const c = json('dist/json/contrast.json');
  const fails = Object.entries(c).flatMap(([k, rows]) => rows.filter((r) => !r.pass).map((r) => `${k} ${r.fg}/${r.bg} ${r.ratio}`));
  assert.deepEqual(fails, []);
});

test('objeto TS: valores numéricos pro React Native e uma família por fonte', async () => {
  const { themes, getTheme } = await import(path.join(pkg, 'dist/ts/index.js'));
  for (const t of cfg.themes) for (const m of cfg.modes) {
    const th = themes[t][m];
    assert.equal(typeof th.space['4'], 'number');
    assert.equal(typeof th.radius.md, 'number');
    assert.ok(!th.font.body.includes(','), `${t} font.body deve ser uma família só`);
    assert.match(th.color.bg, /^#[0-9a-f]{6}$/i);
  }
  assert.throws(() => getTheme('nao-existe'));
});

test('tipos do pacote compilam', () => {
  execFileSync(path.join(pkg, 'node_modules/.bin/tsc'), ['--noEmit', '--strict', '--module', 'nodenext', '--moduleResolution', 'nodenext', '--skipLibCheck', path.join(pkg, 'test/consumer.ts')], { stdio: 'pipe' });
});

test('Tailwind v4 gera utilitários a partir do tema', async () => {
  const { compile } = await import('@tailwindcss/node');
  const css = `@import "tailwindcss";\n${read('dist/css/somar.css')}\n${read('dist/tailwind/theme.css')}`;
  const c = await compile(css, { base: pkg, onDependency: () => {} });
  const outCss = c.build(['bg-primary', 'text-on-primary', 'rounded-md', 'font-display', 'text-title', 'fill-chart-1', 'dark:bg-surface', 'ease-standard']);
  assert.match(outCss, /\.bg-primary\s*\{\s*background-color: var\(--ds-color-primary\)/);
  assert.match(outCss, /\.rounded-md\s*\{\s*border-radius: var\(--ds-radius-md\)/);
  assert.match(outCss, /\.text-title\s*\{[^}]*font-size: var\(--ds-type-title-size\)/);
  assert.match(outCss, /data-theme="dark"/);
  assert.match(outCss, /prefers-color-scheme: dark/);
});

test('preset Tailwind v3 aponta pras variáveis', async () => {
  const { createRequire } = await import('node:module');
  const preset = createRequire(import.meta.url)(path.join(pkg, 'dist/tailwind/preset.cjs'));
  assert.equal(preset.theme.extend.colors.primary, 'var(--ds-color-primary)');
  assert.equal(preset.theme.extend.colors['chart-1'], 'var(--ds-color-chart-1)');
});

test('layout: breakpoints iguais aos do Tailwind (sm a 2xl), containers e clamp fluido', async () => {
  const { breakpoints, containers, media, fluid, themes } = await import(path.join(pkg, 'dist/ts/index.js'));
  assert.deepEqual(breakpoints, { xs: 480, sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536, '3xl': 1920, '4xl': 2560, '5xl': 3840 });
  assert.equal(containers.content, 1200);
  assert.equal(media.md, '(min-width: 48rem)');
  assert.equal(fluid['space-gutter'].min, 16);
  assert.equal(themes.somar.light.space.gutter, 16, 'React Native recebe o mínimo (celular)');
  const css = read('dist/css/pista.css');
  assert.match(css, /--ds-space-gutter: clamp\(1rem, .+vw, 4rem\);/);
  assert.match(css, /--ds-type-title-size: clamp\(2rem, .+vw, 2\.5rem\);/);
  assert.match(read('dist/css/media.css'), /@custom-media --ds-below-sm \(width < 40rem\);/);
});

test('tipografia fluida: nunca menor que o valor base nem que 16px no corpo, e cresce até o máximo', () => {
  // avalia o clamp nas larguras extremas
  const evalClamp = (v, vw) => {
    const m = v.match(/^clamp\(([\d.]+)rem, (-?[\d.]+)rem \+ (-?[\d.]+)vw, ([\d.]+)rem\)$/);
    if (!m) return parseFloat(v) * (v.endsWith('rem') ? 16 : 1);
    const [lo, b, s, hi] = m.slice(1).map(Number);
    return Math.min(hi * 16, Math.max(lo * 16, b * 16 + (s * vw) / 100));
  };
  for (const t of cfg.themes) {
    const tok = json(`dist/json/${t}.light.json`);
    for (const role of ['title', 'section', 'body', 'meta', 'eyebrow']) {
      const size = tok[`--ds-type-${role}-size`], line = tok[`--ds-type-${role}-line`];
      const at320 = evalClamp(size, 320), at3840 = evalClamp(size, 3840);
      assert.ok(at3840 >= at320, `${t} ${role} cresce`);
      assert.ok(evalClamp(line, 320) >= at320 && evalClamp(line, 3840) >= at3840, `${t} ${role}: linha >= tamanho`);
      if (role === 'body') assert.ok(at320 >= 15, `${t} corpo legível no celular`);
    }
  }
});

test('Tailwind v4: breakpoints 3xl/4xl, max-w-content e px-gutter', async () => {
  const { compile } = await import('@tailwindcss/node');
  const css = `@import "tailwindcss";\n${read('dist/css/somar.css')}\n${read('dist/tailwind/theme.css')}`;
  const c = await compile(css, { base: pkg, onDependency: () => {} });
  const out = c.build(['3xl:grid-cols-4', 'max-w-content', 'px-gutter', 'py-section', 'sm:flex']);
  assert.match(out, /@media \(width >= 120rem\)/);
  assert.match(out, /@media \(width >= 40rem\)/, 'sm continua 40rem (640px), como no Tailwind');
  assert.match(out, /max-width: var\(--container-content\)/);
  assert.match(out, /padding-inline: var\(--ds-space-gutter\)/);
});

test('tela muito larga: conteúdo mais largo em 1920, zoom da página em 2560 (1,5x) e 3840 (2x), desligável', async () => {
  const { largeScreen, zoom, breakpoints } = await import(path.join(pkg, 'dist/ts/index.js'));
  assert.equal(largeScreen['3xl']['container-content'], 1440);
  assert.deepEqual(zoom, { '4xl': 1.5, '5xl': 2 });
  assert.equal(breakpoints['5xl'], 3840);
  for (const f of ['somar.css', 'all.css']) {
    const css = read(`dist/css/${f}`);
    assert.match(css, /@media \(width >= 160rem\) \{\n  :root:not\(\[data-zoom="off"\]\) \{\n    zoom: 1\.5;/);
    assert.match(css, /@media \(width >= 240rem\) \{\n  :root:not\(\[data-zoom="off"\]\) \{\n    zoom: 2;/);
  }
});

test('com zoom, nenhum valor fluido continua crescendo depois de 2560px (não soma vw com zoom)', () => {
  for (const t of cfg.themes) {
    const tok = json(`dist/json/${t}.light.json`);
    for (const [k, v] of Object.entries(tok)) {
      const m = String(v).match(/^clamp\(([\d.]+)rem, (-?[\d.]+)rem \+ (-?[\d.]+)vw, ([\d.]+)rem\)$/);
      if (!m) continue;
      const [lo, b, s, hi] = m.slice(1).map(Number);
      assert.ok(b * 16 + (s * 2560) / 100 >= hi * 16 - 0.01, `${t} ${k} já está no máximo em 2560px`);
    }
  }
});
