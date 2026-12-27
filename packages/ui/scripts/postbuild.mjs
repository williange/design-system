// Depois do tsup:
// 1. põe "use client" no topo de cada .js (os primitivos Radix precisam do navegador; Next.js App Router exige a diretiva);
// 2. copia o CSS dos componentes pra dist/ (só usa var(--ds-*), vale pra qualquer tema).
import fs from 'node:fs';
import path from 'node:path';
for (const f of fs.readdirSync('dist', { recursive: true }).map(String).filter((f) => f.endsWith('.js'))) {
  const p = path.join('dist', f);
  const s = fs.readFileSync(p, 'utf8');
  if (!s.startsWith('"use client"')) fs.writeFileSync(p, '"use client";\n' + s);
}
fs.copyFileSync('src/styles.css', 'dist/styles.css');
console.log('use client + dist/styles.css', Math.round(fs.statSync('dist/styles.css').size / 1024) + ' KB');
