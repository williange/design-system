// Gera dist/ a partir de src/ (DTCG) usando Style Dictionary para resolver referências.
// Saídas: css/<tema>.css, css/all.css, css/primitives.css, tailwind/theme.css, tailwind/preset.cjs,
//         ts/index.js + index.d.ts, json/<tema>.<modo>.json, json/meta.json, json/contrast.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';
import { contrast } from './contrast.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = path.resolve(here, '..');
const repo = path.resolve(pkg, '../..');
const cfg = JSON.parse(fs.readFileSync(path.join(repo, 'ds.config.json'), 'utf8'));
const P = cfg.cssPrefix; // prefixo das variáveis CSS (neutro, não muda com o nome do escopo)
const dist = path.join(pkg, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
const out = (rel, text) => { const f = path.join(dist, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };

const SEMANTIC_ROOTS = ['color', 'font', 'weight', 'radius', 'type'];
const SHARED_ROOTS = ['space', 'size', 'duration', 'easing'];

/** Resolve um tema+modo e devolve os tokens já resolvidos (valor cru, sem transform de CSS). */
async function resolve(theme, mode) {
  const sd = new StyleDictionary({
    source: [path.join(pkg, 'src/base/**/*.json'), path.join(pkg, `src/themes/${theme}/common.json`), path.join(pkg, `src/themes/${theme}/${mode}.json`)],
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: { raw: { transforms: ['name/kebab'] } },
  });
  const dict = await sd.getPlatformTokens('raw');
  return dict.allTokens.map((t) => ({
    path: t.path, name: t.path.join('-'), type: t.$type, value: t.$value,
    semantic: t.filePath.includes(`${path.sep}themes${path.sep}`),
    status: t.$extensions?.ds?.status ?? (t.original?.$extensions?.ds?.status) ?? 'final',
    ref: typeof t.original?.$value === 'string' && t.original.$value.startsWith('{') ? t.original.$value.slice(1, -1) : null,
  }));
}

const cssValue = (t) => {
  if (t.type === 'fontFamily') return (Array.isArray(t.value) ? t.value : [t.value]).map((f) => (/\s/.test(f) && !f.startsWith('ui-') ? `"${f}"` : f)).join(', ');
  if (t.type === 'cubicBezier') return `cubic-bezier(${t.value.join(', ')})`;
  return String(t.value);
};
const num = (v) => (typeof v === 'string' && /^-?[\d.]+(px|ms)$/.test(v) ? parseFloat(v) : v);
const decls = (tokens, indent = '  ') => tokens.map((t) => `${indent}--${P}-${t.name}: ${cssValue(t)};`).join('\n');

function setDeep(obj, p, v) { let n = obj; p.slice(0, -1).forEach((k) => (n = n[k] ??= {})); n[p.at(-1)] = v; }

const data = {}; // data[theme][mode] = tokens
for (const theme of cfg.themes) {
  data[theme] = {};
  for (const mode of cfg.modes) data[theme][mode] = await resolve(theme, mode);
}

const pick = (tokens, roots) => tokens.filter((t) => roots.includes(t.path[0]) && (roots === SHARED_ROOTS || t.semantic));
const header = `/* Gerado por @williange/tokens (scripts/build.mjs). Não edite: mude src/ e rode pnpm build. */\n`;
const any = data[cfg.themes[0]].light;
const sharedDecls = decls(pick(any, SHARED_ROOTS));

// ---- CSS por tema (um app importa só o seu) e all.css (docs, troca de tema) ----
let all = `${header}:root {\n${sharedDecls}\n}\n`;
for (const theme of cfg.themes) {
  const L = pick(data[theme].light, SEMANTIC_ROOTS);
  const D = pick(data[theme].dark, SEMANTIC_ROOTS).filter((t) => t.path[0] === 'color');
  const sel = `[data-app="${theme}"]`;
  const block = (rootSel) => [
    `${rootSel} {\n  color-scheme: light;\n${decls(L)}\n}`,
    `@media (prefers-color-scheme: dark) {\n  ${rootSel.split(', ').map((s) => `${s}:not([data-theme="light"])`).join(', ')} {\n    color-scheme: dark;\n${decls(D, '    ')}\n  }\n}`,
    `${rootSel.split(', ').map((s) => `${s}[data-theme="dark"]`).join(', ')} {\n  color-scheme: dark;\n${decls(D)}\n}`,
  ].join('\n');
  out(`css/${theme}.css`, `${header}/* Tema ${theme}. Claro por padrão; escuro pelo sistema ou com data-theme="dark" no <html>. */\n:root {\n${sharedDecls}\n}\n${block(`:root, ${sel}`)}\n`);
  all += `${block(sel)}\n`;
}
out('css/all.css', all);

// ---- primitivos (referência; apps devem usar a semântica) ----
const prims = any.filter((t) => !t.semantic && !SHARED_ROOTS.includes(t.path[0]));
const primsAll = new Map();
for (const theme of cfg.themes) for (const t of data[theme].light) if (!t.semantic) primsAll.set(t.name, t);
out('css/primitives.css', `${header}:root {\n${decls([...primsAll.values()].filter((t) => !SHARED_ROOTS.includes(t.path[0])))}\n}\n`);

// ---- Tailwind v4 (@theme inline) e preset v3 ----
const sem = pick(any, SEMANTIC_ROOTS);
const tw = [];
for (const t of sem) {
  const v = `var(--${P}-${t.name})`;
  const [root, ...rest] = t.path;
  const key = rest.join('-');
  if (root === 'color') tw.push(`  --color-${key}: ${v};`);
  if (root === 'font') tw.push(`  --font-${key === 'body' ? 'sans' : key}: ${v};`);
  if (root === 'radius') tw.push(`  --radius-${key}: ${v};`);
  if (root === 'type' && rest[1] === 'size') tw.push(`  --text-${rest[0]}: ${v};\n  --text-${rest[0]}--line-height: var(--${P}-type-${rest[0]}-line);\n  --text-${rest[0]}--font-weight: var(--${P}-type-${rest[0]}-weight);`);
}
for (const t of pick(any, SHARED_ROOTS)) if (t.path[0] === 'easing') tw.push(`  --ease-${t.path[1]}: var(--${P}-${t.name});`);
out('tailwind/theme.css', `${header}/* Tailwind v4. Em globals.css:\n   @import "tailwindcss";\n   @import "@williange/tokens/css/<tema>.css";\n   @import "@williange/tokens/tailwind/theme.css";\n   Uso: bg-bg text-ink bg-primary text-on-primary text-success fill-chart-1 font-display rounded-md text-title */\n\n@custom-variant dark {\n  &:where([data-theme="dark"], [data-theme="dark"] *) { @slot; }\n  @media (prefers-color-scheme: dark) {\n    &:where(:root:not([data-theme="light"]) *) { @slot; }\n  }\n}\n\n@theme inline {\n${tw.join('\n')}\n}\n`);

const preset = { theme: { extend: { colors: {}, fontFamily: {}, borderRadius: {}, fontSize: {}, spacing: {}, transitionTimingFunction: {}, minHeight: {}, minWidth: {} } } };
const ex = preset.theme.extend;
for (const t of sem) {
  const v = `var(--${P}-${t.name})`; const [root, ...rest] = t.path; const key = rest.join('-');
  if (root === 'color') ex.colors[key] = v;
  if (root === 'font') ex.fontFamily[key === 'body' ? 'sans' : key] = v;
  if (root === 'radius') ex.borderRadius[key] = v;
  if (root === 'type' && rest[1] === 'size') ex.fontSize[rest[0]] = [v, { lineHeight: `var(--${P}-type-${rest[0]}-line)`, fontWeight: `var(--${P}-type-${rest[0]}-weight)` }];
}
for (const t of pick(any, SHARED_ROOTS)) {
  if (t.path[0] === 'easing') ex.transitionTimingFunction[t.path[1]] = `var(--${P}-${t.name})`;
  if (t.path[0] === 'size') { ex.minHeight[t.path[1]] = `var(--${P}-${t.name})`; ex.minWidth[t.path[1]] = `var(--${P}-${t.name})`; }
}
out('tailwind/preset.cjs', `/* Gerado. Tailwind v3: presets: [require('@williange/tokens/tailwind/preset')] + importar css/<tema>.css. */\nmodule.exports = ${JSON.stringify(preset, null, 2)};\n`);

// ---- TS / React Native ----
const toObj = (tokens, roots) => {
  const o = {};
  for (const t of tokens.filter((x) => roots.includes(x.path[0]))) {
    let v = num(t.value);
    if (t.type === 'fontFamily') v = Array.isArray(t.value) ? t.value[0] : t.value; // RN aceita uma família só
    setDeep(o, t.path, v);
  }
  return o;
};
const themesObj = {}; const varsObj = {}; const meta = { themes: {}, generatedFrom: 'src/' }; const contrastAll = {};
for (const theme of cfg.themes) {
  themesObj[theme] = {};
  for (const mode of cfg.modes) {
    const toks = data[theme][mode];
    const semToks = pick(toks, SEMANTIC_ROOTS);
    themesObj[theme][mode] = { ...toObj(semToks, SEMANTIC_ROOTS), ...toObj(pick(toks, SHARED_ROOTS), SHARED_ROOTS) };
    // fontStack (web) além da família única
    themesObj[theme][mode].fontStack = Object.fromEntries(semToks.filter((t) => t.path[0] === 'font').map((t) => [t.path[1], cssValue(t)]));
    out(`json/${theme}.${mode}.json`, JSON.stringify(Object.fromEntries([...semToks, ...pick(toks, SHARED_ROOTS)].map((t) => [`--${P}-${t.name}`, cssValue(t)])), null, 2) + '\n');
    contrastAll[`${theme}.${mode}`] = contrast(Object.fromEntries(semToks.filter((t) => t.path[0] === 'color').map((t) => [t.path.slice(1).join('-'), t.value])));
  }
  const L = pick(data[theme].light, SEMANTIC_ROOTS), D = pick(data[theme].dark, SEMANTIC_ROOTS);
  meta.themes[theme] = {
    provisional: { light: L.filter((t) => t.status !== 'final').map((t) => t.name), dark: D.filter((t) => t.status !== 'final' && t.path[0] === 'color').map((t) => t.name) },
    refs: { light: Object.fromEntries(L.map((t) => [t.name, t.ref])), dark: Object.fromEntries(D.filter((t) => t.path[0] === 'color').map((t) => [t.name, t.ref])) },
  };
}
for (const t of [...sem, ...pick(any, SHARED_ROOTS)]) setDeep(varsObj, t.path, `var(--${P}-${t.name})`);
out('json/meta.json', JSON.stringify(meta, null, 2) + '\n');
out('json/contrast.json', JSON.stringify(contrastAll, null, 2) + '\n');
out('json/primitives.json', JSON.stringify(Object.fromEntries([...primsAll.values()].map((t) => [t.name, cssValue(t)])), null, 2) + '\n');

const js = `${'// Gerado. Não edite.'}
/** Valores por tema e modo. Números em px/ms (servem pro React Native e pra estilos inline). */
export const themes = ${JSON.stringify(themesObj, null, 2)};
/** Nomes dos temas disponíveis. */
export const themeNames = ${JSON.stringify(cfg.themes)};
/** Referências às variáveis CSS (pra CSS-in-JS ou style={{}}), iguais em todos os temas. */
export const vars = ${JSON.stringify(varsObj, null, 2)};
/** Devolve os valores de um tema. */
export function getTheme(name, mode = 'light') {
  const t = themes[name];
  if (!t) throw new Error('Tema desconhecido: ' + name + '. Use: ' + themeNames.join(', '));
  return t[mode];
}
`;
out('ts/index.js', js);
const dts = `// Gerado. Não edite.
export type ThemeName = ${cfg.themes.map((t) => `'${t}'`).join(' | ')};
export type Mode = ${cfg.modes.map((m) => `'${m}'`).join(' | ')};
export type Theme = typeof themes['${cfg.themes[0]}']['light'];
export declare const themes: ${JSON.stringify(themesObj[cfg.themes[0]] && Object.fromEntries(cfg.themes.map((t) => [t, { light: '__T__', dark: '__T__' }]))).replace(/"__T__"/g, '__Shape__')};
export declare const themeNames: readonly ThemeName[];
export declare const vars: ${JSON.stringify(varsObj).replace(/"var\([^"]+\)"/g, 'string')};
export declare function getTheme(name: ThemeName, mode?: Mode): Theme;
`;
// Forma (tipos) do tema: derivada do primeiro tema claro
const shape = (o) => (Array.isArray(o) ? 'readonly number[]' : typeof o === 'object' ? `{ ${Object.entries(o).map(([k, v]) => `${/^[a-z_$][\w$]*$/i.test(k) ? k : JSON.stringify(k)}: ${shape(v)}`).join('; ')} }` : typeof o);
out('ts/index.d.ts', dts.replace(/__Shape__/g, '__S').replace('export declare const themes', `type __S = ${shape(themesObj[cfg.themes[0]].light)};\nexport declare const themes`).replace(/\{"(\w+)":/g, '{ $1:').replace(/,"(\w+)":/g, ', $1:').replace(/"(\w[\w-]*)":/g, '"$1":'));

// ---- relatório no terminal ----
let fails = 0;
for (const [k, rows] of Object.entries(contrastAll)) for (const r of rows) if (!r.pass) { fails++; console.log(`  contraste abaixo: ${k} ${r.fg} sobre ${r.bg} = ${r.ratio} (mín ${r.min})`); }
const nTok = Object.values(data).flatMap((m) => Object.values(m)).reduce((a, t) => a + t.length, 0);
console.log(`@williange/tokens: ${cfg.themes.length} temas x ${cfg.modes.length} modos, ${sem.length} tokens semânticos por tema, ${nTok} resolvidos, ${fails} pares abaixo do mínimo de contraste.`);
