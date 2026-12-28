// Gera preview/index.html: prévia estática (um arquivo só) dos tokens, com troca de app e modo.
// Uso: pnpm --filter @williange/docs preview  (depois de pnpm build)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire(import.meta.url);
const tokDist = path.dirname(path.dirname(req.resolve('@williange/tokens')));
const read = (p) => fs.readFileSync(path.join(tokDist, p), 'utf8');
const { themes, themeNames, breakpoints, containers, fluid, zoom, largeScreen } = await import(path.join(tokDist, 'ts/index.js'));
const meta = JSON.parse(read('json/meta.json'));
const contrast = JSON.parse(read('json/contrast.json'));
const css = read('css/all.css');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const data = JSON.stringify({ themes, themeNames, meta, contrast, breakpoints, containers, fluid, zoom, largeScreen }).replace(/</g, '\\u003c');
const LABEL = { somar: 'Somar', pista: 'Pista (ANAC)', prateleira: 'Prateleira (estoque)', casal: 'Casal (site do casal)', casa: 'Casa (homepage)' };

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Design system dos apps: tokens</title>
<meta name="claude:search" content="Prévia dos tokens de um design system com um tema por app, cada um em claro e escuro. Troque o app e o modo no topo e veja cores semânticas, contraste WCAG, tipografia, espaçamento e raio aplicados numa tela de exemplo. Parecido com uma página de Storybook ou um guia de estilo.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800&family=Nunito+Sans:wght@400;600;700&family=Archivo:wdth,wght@62..125,700..800&family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,600..700&family=Inter:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,400..800;1,9..144,400..600&family=Space+Grotesk:wght@500;700&display=swap">
<style>
${css}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:80px}
body{margin:0}
#app{min-height:100vh;background:var(--ds-color-bg);color:var(--ds-color-ink);font-family:var(--ds-font-body);font-size:16px;line-height:1.55;transition:background var(--ds-duration-base) var(--ds-easing-standard)}
header{position:sticky;top:0;z-index:5;background:var(--ds-color-panel);color:var(--ds-color-on-panel)}
.wrap{box-sizing:border-box;max-width:calc(var(--ds-container-content) + 2 * var(--ds-space-gutter));margin:0 auto;padding-inline:var(--ds-space-gutter)}
.bar{padding-block:10px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.brand{font-family:var(--ds-font-display);font-weight:var(--ds-weight-display);font-size:18px}
.seg{display:flex;flex-wrap:wrap;gap:6px}
.seg button{min-height:44px;padding:0 14px;border-radius:var(--ds-radius-pill);border:1.5px solid color-mix(in srgb,var(--ds-color-on-panel) 35%,transparent);background:transparent;color:var(--ds-color-on-panel);font:inherit;font-weight:600;cursor:pointer}
.seg button[aria-pressed=true]{background:var(--ds-color-primary);color:var(--ds-color-on-primary);border-color:var(--ds-color-primary)}
button:focus-visible,a:focus-visible{outline:3px solid var(--ds-color-focus);outline-offset:2px}
main{padding-bottom:64px}
.hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:32px;align-items:center;padding:40px 0 24px}
@media(width < 48rem){.hero{grid-template-columns:minmax(0,1fr)}}
h1{font-family:var(--ds-font-display);font-weight:var(--ds-weight-display);font-size:clamp(32px,5vw,48px);line-height:1.05;margin:0 0 12px}
h2{font-family:var(--ds-font-display);font-weight:var(--ds-weight-display);font-size:var(--ds-type-section-size);line-height:var(--ds-type-section-line);margin:48px 0 8px}
.lead{font-size:17px;max-width:62ch;color:var(--ds-color-ink-muted);margin:0}
.figs{display:flex;flex-wrap:wrap;gap:28px;margin-top:20px}
.figs b{display:block;font-family:var(--ds-font-display);font-weight:var(--ds-weight-display);font-size:32px;line-height:1.05;color:var(--ds-color-primary-text);font-variant-numeric:tabular-nums}
.figs span{font-size:13px;color:var(--ds-color-ink-muted)}
.muted{color:var(--ds-color-ink-muted);font-size:14px}
.screen{background:var(--ds-color-surface);border:1px solid var(--ds-color-line);border-radius:var(--ds-radius-xl);padding:18px;display:grid;gap:14px;box-shadow:0 18px 40px -24px rgb(0 0 0 / .35)}
.board{background:linear-gradient(135deg,var(--ds-color-gradient-start),var(--ds-color-gradient-end));color:var(--ds-color-on-panel);border-radius:var(--ds-radius-lg);padding:18px}
.board small{font-size:var(--ds-type-eyebrow-size);font-weight:700}
.board .v{font-family:var(--ds-font-display);font-weight:var(--ds-weight-display);font-size:var(--ds-type-title-size);line-height:var(--ds-type-title-line);margin-top:4px;font-variant-numeric:tabular-nums}
.row{display:flex;justify-content:space-between;gap:12px;font-variant-numeric:tabular-nums;font-family:var(--ds-font-num)}
.bars{display:flex;gap:6px;height:10px}.bars i{border-radius:4px}
.pills{display:flex;flex-wrap:wrap;gap:8px}
.pill{border-radius:var(--ds-radius-pill);padding:4px 10px;font-size:13px;font-weight:600}
.btns{display:flex;gap:8px;flex-wrap:wrap}
.btn{min-height:44px;padding:0 18px;border:0;border-radius:var(--ds-radius-md);font:inherit;font-weight:var(--ds-weight-strong);background:var(--ds-color-primary);color:var(--ds-color-on-primary);cursor:pointer}
.btn.sec{background:transparent;color:var(--ds-color-ink);box-shadow:inset 0 0 0 1.5px var(--ds-color-line)}
.toc{display:flex;gap:16px;overflow-x:auto;padding:12px 0;border-bottom:1px solid var(--ds-color-line)}
.toc a{flex:none;color:var(--ds-color-primary-text);font-weight:600;text-decoration:none;min-height:44px;display:inline-flex;align-items:center}
.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,170px),1fr))}
.sw{border:1px solid var(--ds-color-line);border-radius:var(--ds-radius-md);overflow:hidden;background:var(--ds-color-surface)}
.sw .c{height:60px;display:flex;align-items:center;justify-content:center;font-weight:700}
.sw .t{padding:8px 10px;font-size:13px;line-height:1.4}
code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;overflow-wrap:anywhere}
.tag{display:inline-block;margin-left:4px;padding:0 7px;border-radius:999px;font-size:11px;font-weight:700;background:var(--ds-color-warning-bg);color:var(--ds-color-warning)}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--ds-color-line)}
td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
.typ{display:grid;grid-template-columns:150px minmax(0,1fr);gap:16px;align-items:baseline;padding:12px 0;border-bottom:1px solid var(--ds-color-line)}
@media(width < 40rem){.typ{grid-template-columns:minmax(0,1fr);gap:4px}}
.bp{display:grid;gap:6px}.bp div{display:grid;grid-template-columns:4.5rem 5.5rem minmax(0,1fr);gap:10px;align-items:baseline;padding:8px 0;border-bottom:1px solid var(--ds-color-line);font-size:14px}
.bp div[data-on]{background:var(--ds-color-highlight);color:var(--ds-color-on-highlight);border-radius:6px;padding-inline:8px}
.now{display:inline-block;margin-top:8px;padding:6px 12px;border-radius:999px;background:var(--ds-color-surface-raised);font-weight:700;font-variant-numeric:tabular-nums}
.sp{display:flex;align-items:center;gap:12px;font-size:13px}.sp i{height:14px;border-radius:3px;background:var(--ds-color-chart-1)}
.rads{display:flex;flex-wrap:wrap;gap:16px}.rads div div{width:96px;height:68px;background:var(--ds-color-highlight);border:1.5px solid var(--ds-color-line)}
pre{overflow-x:auto;background:var(--ds-color-surface);border:1px solid var(--ds-color-line);border-radius:var(--ds-radius-md);padding:14px;margin:8px 0 0}
.cp{float:right;min-height:44px}
footer{padding-block:24px 40px;font-size:13px;color:var(--ds-color-ink-muted)}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
</head>
<body>
<div id="app" data-app="somar" data-theme="light">
<header><div class="bar wrap">
  <div class="brand">Design system · tokens</div>
  <div class="seg" id="apps" role="group" aria-label="App">${themeNames.map((t) => `<button data-app="${t}" aria-pressed="false">${esc(LABEL[t] ?? t)}</button>`).join('')}</div>
  <div class="seg" id="modes" role="group" aria-label="Modo"><button data-mode="light" aria-pressed="false">Claro</button><button data-mode="dark" aria-pressed="false">Escuro</button></div>
</div></header>
<main class="wrap">
  <section class="hero">
    <div>
      <h1>Uma base, um tema por app</h1>
      <p class="lead">Os três apps usam os mesmos nomes de token (<code>--ds-color-primary</code>, <code>--ds-radius-md</code>…). Trocar o app no topo só troca os valores. A tela ao lado é a mesma marcação nos três.</p>
      <div class="figs" id="figs"></div>
    </div>
    <div class="screen" aria-label="Tela de exemplo">
      <div class="board"><small>RESUMO DE DEZEMBRO</small><div class="v">R$ 3.284,90</div></div>
      <div class="row"><span>Entrou</span><strong style="color:var(--ds-color-success)">+ R$ 9.120,00</strong></div>
      <div class="row"><span>Saiu</span><strong style="color:var(--ds-color-danger)">− R$ 5.835,10</strong></div>
      <div class="bars"><i style="flex:38;background:var(--ds-color-chart-1)"></i><i style="flex:24;background:var(--ds-color-chart-2)"></i><i style="flex:22;background:var(--ds-color-chart-3)"></i><i style="flex:16;background:var(--ds-color-chart-4)"></i></div>
      <div class="pills"><span class="pill" style="background:var(--ds-color-success-bg);color:var(--ds-color-success)">✓ Em dia</span><span class="pill" style="background:var(--ds-color-warning-bg);color:var(--ds-color-warning)">◷ Vence logo</span><span class="pill" style="background:var(--ds-color-danger-bg);color:var(--ds-color-danger)">✕ Estourou</span><span class="pill" style="background:var(--ds-color-info-bg);color:var(--ds-color-info)">↓ Abaixo do mínimo</span></div>
      <div class="btns"><button class="btn">Salvar</button><button class="btn sec">Cancelar</button></div>
      <div class="muted">Valores de exemplo.</div>
    </div>
  </section>
  <nav class="toc"><a href="#cores">Cores</a><a href="#contraste">Contraste</a><a href="#tipografia">Tipografia</a><a href="#espaco">Espaço e raio</a><a href="#layout">Telas</a><a href="#uso">Como usar</a></nav>
  <section id="cores"><h2>Cores semânticas</h2><p class="muted">Selo amarelo = valor que eu derivei porque o app ainda não tinha. O resto veio dos tokens escolhidos em cada canal.</p><div id="colors"></div></section>
  <section id="contraste"><h2>Contraste</h2><p class="muted">WCAG 2.x. Texto: mínimo 4,5:1. Gráfico e anel de foco: 3:1. O build calcula e um teste trava se algum par cair.</p><div class="scroll"><table><thead><tr><th>Texto</th><th>Fundo</th><th>Amostra</th><th class="n">Razão</th><th class="n">Mín.</th></tr></thead><tbody id="ctr"></tbody></table></div></section>
  <section id="tipografia"><h2>Tipografia</h2><p class="muted" id="fonts"></p><div id="type"></div></section>
  <section id="espaco"><h2>Espaço e raio</h2><p class="muted">Espaço (base 4 px), movimento e alvo de toque (44 px) são iguais nos três. O raio muda por tema.</p><div id="space" style="display:grid;gap:6px"></div><h2 style="font-size:16px">Raio</h2><div class="rads" id="rad"></div></section>
  <section id="layout"><h2>Telas, de 320px a 4K</h2><p class="muted">Breakpoints iguais ao Tailwind de sm a 2xl, mais 3xl, 4xl e 5xl pra tela grande. Em 2560 e 3840 (sem escala do sistema) a página inteira cresce por zoom, em vez de virar uma coluna estreita. A linha marcada é a desta tela.</p><div class="bp" id="bps"></div><p class="now" id="now"></p>
    <h2 style="font-size:16px">Largura do conteúdo</h2><div class="bp" id="cont"></div></section>
  <section id="uso"><h2>Como usar num app</h2>
    <p class="muted">Next.js + Tailwind v4, em <code>app/globals.css</code>:</p>
    <pre><button class="btn sec cp" data-copy="c1">Copiar</button><code id="c1">@import "tailwindcss";
@import "@williange/tokens/css/somar.css";
@import "@williange/tokens/tailwind/theme.css";

/* &lt;button class="bg-primary text-on-primary rounded-md font-display"&gt; */</code></pre>
    <p class="muted" style="margin-top:16px">React Native ou estilo inline:</p>
    <pre><button class="btn sec cp" data-copy="c2">Copiar</button><code id="c2">import { getTheme } from '@williange/tokens';
const t = getTheme('pista', 'dark');
// t.color.primary === '${esc(themes.pista.dark.color.primary)}', t.space[4] === 16, t.radius.md === 6</code></pre>
  </section>
</main>
<footer class="wrap">Gerado de @williange/tokens 0.3 (responsivo de 320px a 4K). Prévia privada.</footer>
</div>
<script>
{
const D = ${data};
const app = document.getElementById('app');
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GROUPS = [
  ['Fundo e texto', ['bg','surface','surface-raised','ink','ink-muted','line']],
  ['Marca e ação', ['primary','on-primary','primary-text','accent','on-accent','highlight','on-highlight','panel','on-panel','focus']],
  ['Estados', ['success','success-bg','danger','danger-bg','on-danger','warning','warning-bg','info','info-bg','neutral','neutral-bg']],
  ['Gráficos e degradê', ['chart-1','chart-2','chart-3','chart-4','gradient-start','gradient-end']],
];
const ON = {primary:'on-primary',accent:'on-accent',highlight:'on-highlight',panel:'on-panel',danger:'on-danger','success-bg':'success','danger-bg':'danger','warning-bg':'warning','info-bg':'info','neutral-bg':'neutral',bg:'ink',surface:'ink','surface-raised':'ink'};
const hex = (c, k) => { const m = k.match(/^(chart|gradient)-(.+)$/); return m ? c[m[1]][m[2]] : c[k]; };
let state = { app: 'somar', mode: 'light' };
try { const s = JSON.parse(localStorage.getItem('ds-preview') || '{}'); if (D.themeNames.includes(s.app)) state.app = s.app; if (s.mode === 'light' || s.mode === 'dark') state.mode = s.mode; else if (document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)) state.mode = 'dark'; } catch (e) {}
function render() {
  const { app: a, mode: m } = state;
  app.dataset.app = a; app.dataset.theme = m;
  document.querySelectorAll('#apps button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.app === a));
  document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === m));
  const t = D.themes[a][m], prov = D.meta.themes[a].provisional, refs = D.meta.themes[a].refs;
  const isProv = (n) => (m === 'light' ? prov.light : prov.dark).includes(n) || (!n.startsWith('color-') && prov.light.includes(n));
  const rows = D.contrast[a + '.' + m];
  const minText = Math.min(...rows.filter((r) => r.min === 4.5).map((r) => r.ratio));
  const nProv = (m === 'light' ? prov.light : prov.dark).filter((n) => n.startsWith('color-')).length;
  $('figs').innerHTML = [[Object.keys(D.themes).length, 'temas'], [rows.filter((r) => r.pass).length + '/' + rows.length, 'pares de contraste ok'], [minText.toFixed(2).replace('.', ',') + ':1', 'menor contraste de texto'], [nProv, 'cores provisórias neste modo']].map(([v, l]) => '<div><b>' + esc(v) + '</b><span>' + esc(l) + '</span></div>').join('');
  $('colors').innerHTML = GROUPS.map(([title, keys]) => '<h2 style="font-size:16px;margin-top:24px">' + esc(title) + '</h2><div class="grid">' + keys.map((k) => {
    const n = 'color-' + k, on = ON[k];
    return '<div class="sw"><div class="c" style="background:var(--ds-' + n + ');' + (on ? 'color:var(--ds-color-' + on + ')' : '') + '">' + (on ? 'Aa' : '') + '</div><div class="t"><strong>' + esc(k) + '</strong>' + (isProv(n) ? '<span class="tag">provisório</span>' : '') + '<br><code>' + esc(hex(t.color, k)) + '</code><br><code class="muted">' + esc(refs[m][n] || '') + '</code></div></div>';
  }).join('') + '</div>').join('');
  $('ctr').innerHTML = rows.map((r) => '<tr><td><code>' + esc(r.fg) + '</code></td><td><code>' + esc(r.bg) + '</code></td><td><span style="background:var(--ds-color-' + esc(r.bg) + ');color:var(--ds-color-' + esc(r.fg) + ');padding:2px 10px;border-radius:6px;font-weight:700">Aa 123</span></td><td class="n">' + r.ratio.toFixed(2).replace('.', ',') + (r.pass ? '' : ' ✕') + '</td><td class="n">' + String(r.min).replace('.', ',') + '</td></tr>').join('');
  $('fonts').textContent = 'Título em ' + t.font.display + ', texto em ' + t.font.body + ', números em ' + t.font.num + ' com algarismos tabulares.';
  $('type').innerHTML = Object.entries(t.type).map(([role, v]) => '<div class="typ"><div class="muted"><strong>' + esc(role) + '</strong><br>a partir de ' + v.size + '/' + v.line + ' px · ' + v.weight + (isProv('type-' + role + '-size') ? '<span class="tag">provisório</span>' : '') + '</div><div><div style="font-family:var(--ds-type-' + role + '-family);font-size:var(--ds-type-' + role + '-size);line-height:var(--ds-type-' + role + '-line);font-weight:var(--ds-type-' + role + '-weight)' + (role === 'eyebrow' ? ';text-transform:uppercase;letter-spacing:.06em' : '') + '">' + (role === 'eyebrow' ? 'Próxima etapa' : 'Saldo do mês: R$ 3.284,90') + '</div><span class="muted" data-role></span></div></div>').join('');
  $('space').innerHTML = Object.entries(t.space).map(([k, v]) => { const f = D.fluid['space-' + k]; return '<div class="sp"><code style="width:130px">--ds-space-' + esc(k) + '</code><span style="width:84px;text-align:right">' + (f ? f.min + '→' + f.max + ' px' : v + ' px') + '</span><i style="width:var(--ds-space-' + esc(k) + ')"></i></div>'; }).join('');
  sizes();
  $('rad').innerHTML = Object.entries(t.radius).map(([k, v]) => '<div><div style="border-radius:var(--ds-radius-' + esc(k) + ')"></div><div class="muted">' + esc(k) + ' · ' + (v >= 999 ? 'pílula' : v + ' px') + (isProv('radius-' + k) ? '<span class="tag">provisório</span>' : '') + '</div></div>').join('');
  try { localStorage.setItem('ds-preview', JSON.stringify(state)); } catch (e) {}
}
const WHAT = { base: 'Celular: uma coluna, tabela em cartões', sm: 'Celular deitado: 2 colunas onde cabe', md: 'Tablet: navegação na mesma linha', lg: 'Notebook pequeno', xl: 'Notebook e desktop', '2xl': 'Desktop grande', '3xl': 'Full HD: conteúdo de 1200 → 1440 px', '4xl': '2K: zoom 1,5x na página', '5xl': '4K: zoom 2x na página' };
function sizes() {
  const w = window.innerWidth;
  const keys = ['base', ...Object.keys(D.breakpoints)];
  const cur = keys.filter((k) => k === 'base' || w >= D.breakpoints[k]).pop();
  $('bps').innerHTML = keys.map((k) => '<div' + (k === cur ? ' data-on' : '') + '><code>' + esc(k) + '</code><span>' + (k === 'base' ? '0' : D.breakpoints[k]) + ' px +</span><span>' + esc(WHAT[k]) + '</span></div>').join('');
  const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
  $('now').textContent = 'Esta tela: ' + w + ' px' + (z > 1 ? ' · zoom ' + String(z).replace('.', ',') + 'x' : '') + ' · texto ' + parseFloat(getComputedStyle(document.body).fontSize) + ' px';
  $('cont').innerHTML = Object.entries(D.containers).map(([k, v]) => '<div><code>' + esc(k) + '</code><span>' + (typeof v === 'number' ? v + ' px' : esc(v)) + '</span><span>' + (k === 'content' ? 'Padrão das telas (1440 px a partir de 1920)' : k === 'wide' ? 'Painéis (1840 px a partir de 1920)' : k === 'narrow' ? 'Formulário e leitura' : 'Texto corrido') + '</span></div>').join('');
  document.querySelectorAll('[data-role]').forEach((el) => { el.textContent = Math.round(parseFloat(getComputedStyle(el.previousElementSibling).fontSize) * 10) / 10 + ' px nesta tela'; });
}
addEventListener('resize', sizes);
$('apps').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { state.app = b.dataset.app; render(); } });
$('modes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { state.mode = b.dataset.mode; render(); } });
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); b.textContent = 'Copiado'; } catch (e) { b.textContent = 'Selecione e copie'; }
  setTimeout(() => (b.textContent = 'Copiar'), 1600);
}));
render();
}
</script>
</body>
</html>
`;
const out = path.join(here, '..', 'preview', 'index.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('prévia:', out, Math.round(html.length / 1024) + ' KB');
