// Servidor estático mínimo pra prévia (gallery/dist). Sem dependência. Uso: node e2e/serve.mjs [porta]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../gallery/dist');
const tokens = path.resolve(here, '../preview/index.html'); // prévia dos tokens em /tokens/
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
http.createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? '/').split('?')[0]);
  let file = url.startsWith('/tokens') ? tokens : path.join(root, url === '/' ? 'index.html' : url);
  if (file !== tokens && (!file.startsWith(root) || !fs.existsSync(file))) file = path.join(root, 'index.html');
  res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(port, () => console.log(`prévia em http://localhost:${port}`));
