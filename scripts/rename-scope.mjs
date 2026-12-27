// Troca o escopo dos pacotes (ex.: @wg -> @williange) em todo o repo. Depois: pnpm install && pnpm build
// Uso: pnpm rename-scope @novo
import fs from 'node:fs';
import path from 'node:path';

const next = process.argv[2];
if (!/^@[a-z0-9][a-z0-9-._]*$/.test(next ?? '')) { console.error('Uso: pnpm rename-scope @novo-escopo (minúsculas)'); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfgPath = path.join(root, 'ds.config.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const prev = cfg.scope;
if (prev === next) { console.log('Escopo já é', next); process.exit(0); }
const SKIP = new Set(['node_modules', 'dist', '.turbo', 'storybook-static', '.git']);
const EXT = /\.(json|mjs|cjs|js|ts|tsx|css|md|html)$/;
let changed = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (EXT.test(e.name) && e.name !== 'pnpm-lock.yaml') {
      const s = fs.readFileSync(p, 'utf8');
      const t = s.split(`${prev}/`).join(`${next}/`);
      if (t !== s) { fs.writeFileSync(p, t); changed++; console.log('  ', path.relative(root, p)); }
    }
  }
})(root);
cfg.scope = next;
fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
console.log(`${prev} -> ${next}: ${changed} arquivos. Agora rode: pnpm install && pnpm build`);
