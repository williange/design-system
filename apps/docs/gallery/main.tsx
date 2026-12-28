// Prévia estática das histórias do Storybook numa página só (sem iframes), pra publicar como artefato.
// Gera com: pnpm --filter @williange/docs gallery
import '@williange/tokens/css/all.css';
import '@williange/ui/styles.css';
import '../src/docs.css';
import './gallery.css';
import { themeNames, type ThemeName } from '@williange/tokens';
import { ToastProvider, TooltipProvider } from '@williange/ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import * as Base from '../src/Base.stories';
import * as Estrutura from '../src/Estrutura.stories';
import * as Padroes from '../src/Padroes.stories';
import * as Temas from '../src/Temas.stories';
import * as Fundamentos from '../src/Fundamentos.stories';
import * as Formularios from '../src/Formularios.stories';
import * as Retorno from '../src/Retorno.stories';
import * as Navegacao from '../src/Navegacao.stories';
import * as Dados from '../src/Dados.stories';
import * as Marcas from '../src/Marcas.stories';
import * as Responsivo from '../src/Responsivo.stories';

import * as Sites from '../src/Sites.stories';

type Mod = Record<string, any>;
const GROUPS: { title: string; mod: Mod }[] = [
  { title: 'Layout responsivo', mod: Responsivo }, { title: 'Base', mod: Base }, { title: 'Formulários', mod: Formularios }, { title: 'Retorno e estado', mod: Retorno }, { title: 'Estrutura', mod: Estrutura },
  { title: 'Navegação', mod: Navegacao }, { title: 'Padrões dos apps', mod: Padroes }, { title: 'Dados, tempo e mídia', mod: Dados }, { title: 'Sites e painéis (0.3)', mod: Sites }, { title: 'Marca Pista', mod: Marcas },
  { title: 'Temas lado a lado', mod: Temas }, { title: 'Fundamentos (tokens)', mod: Fundamentos },
];
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const STORIES = GROUPS.flatMap((g) => Object.entries(g.mod).filter(([k, v]) => k !== 'default' && v && typeof v.render === 'function')
  .map(([k, v]) => ({ group: g.title, name: (v.name as string) ?? k, id: slug(g.title + '-' + ((v.name as string) ?? k)), render: v.render })));
const LABEL: Record<ThemeName, string> = { somar: 'Somar', pista: 'Pista', prateleira: 'Prateleira', casal: 'Casal', casa: 'Casa' };

type St = { app: ThemeName; mode: 'light' | 'dark' };
// ?app=pista&mode=dark fixa o tema (link direto, testes). ?bare=1 tira a moldura: cada história ocupa a tela toda (teste de 320px a 4K).
const Q = new URLSearchParams(location.search);
const BARE = Q.has('bare');
function load(): St {
  const qa = Q.get('app'), qm = Q.get('mode');
  if (qa && themeNames.includes(qa as ThemeName)) return { app: qa as ThemeName, mode: qm === 'dark' ? 'dark' : 'light' };
  try { const s = JSON.parse(localStorage.getItem('ds-gallery') || '{}'); return { app: themeNames.includes(s.app) ? s.app : 'somar', mode: s.mode === 'dark' ? 'dark' : 'light' }; }
  catch { return { app: 'somar', mode: 'light' }; }
}

function Story({ render, app, mode }: { render: any; app: string; mode: string }) {
  return <>{render({}, { globals: { app, mode } })}</>;
}

function App() {
  const [st, setSt] = useState<St>(load);
  const barRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const update = () => document.documentElement.style.setProperty('--g-bar-height', `${bar.getBoundingClientRect().height}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => { observer.disconnect(); document.documentElement.style.removeProperty('--g-bar-height'); };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.app = st.app;
    document.documentElement.dataset.theme = st.mode;
    try { localStorage.setItem('ds-gallery', JSON.stringify(st)); } catch {}
  }, [st]);
  const seg = (items: [string, ReactNode][], cur: string, on: (v: string) => void, label: string) => (
    <div className="g-seg" role="group" aria-label={label}>
      {items.map(([v, l]) => <button key={v} aria-pressed={cur === v} onClick={() => on(v)}>{l}</button>)}
    </div>
  );
  let lastGroup = '';
  if (BARE) return (
    <TooltipProvider><ToastProvider>
      <main className="g-bare">
        {STORIES.map((s) => (
          <section key={s.id} id={s.id} className="g-story" aria-label={s.name} data-group={s.group}>
            <p className="g-name">{s.group} · {s.name}</p>
            <div className="ds-canvas g-canvas" data-app={st.app} data-theme={st.mode}><Story render={s.render} app={st.app} mode={st.mode} /></div>
          </section>
        ))}
      </main>
    </ToastProvider></TooltipProvider>
  );
  return (
    <TooltipProvider>
      <ToastProvider>
        <header className="g-bar" ref={barRef}>
          <strong className="g-brand">@williange/ui</strong>
          {seg(themeNames.map((t) => [t, LABEL[t]]), st.app, (v) => setSt((s) => ({ ...s, app: v as ThemeName })), 'App')}
          {seg([['light', 'Claro'], ['dark', 'Escuro']], st.mode, (v) => setSt((s) => ({ ...s, mode: v as 'light' | 'dark' })), 'Modo')}
        </header>
        <nav className="g-nav scroll" aria-label="Seções">
          {GROUPS.map((g) => <a key={g.title} href={'#' + STORIES.find((s) => s.group === g.title)!.id}>{g.title}</a>)}
        </nav>
        <main className="g-main ui-container ui-container--wide">
          <section className="g-intro">
            <h1>Componentes dos apps, um tema por app</h1>
            <p>Os mesmos componentes React (Radix) nos cinco temas, de um celular de 320px a uma tela 4K. Nenhuma cor fixa: tudo lê os tokens <code>--ds-color-*</code>. Troque o app e o modo no topo. Valores de exemplo.</p>
            <ul className="g-figs">
              <li><b>{STORIES.length}</b><span>exemplos</span></li><li><b>{themeNames.length} × 2</b><span>temas × modos</span></li><li><b>0</b><span>cores fixas no CSS</span></li>
            </ul>
          </section>
          {STORIES.map((s) => {
            const head = s.group !== lastGroup ? <h2 className="g-group">{(lastGroup = s.group)}</h2> : null;
            return (
              <div key={s.id}>
                {head}
                <section id={s.id} className="g-story" aria-label={s.name}>
                  <p className="g-name">{s.name}</p>
                  <div className="ds-canvas g-canvas" data-app={st.app} data-theme={st.mode}><Story render={s.render} app={st.app} mode={st.mode} /></div>
                </section>
              </div>
            );
          })}
        </main>
        <footer className="g-foot ui-container ui-container--wide">Gerado das histórias do Storybook de @williange/ui (responsivo de 320px a 4K). Prévia privada.</footer>
      </ToastProvider>
    </TooltipProvider>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
