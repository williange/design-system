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
