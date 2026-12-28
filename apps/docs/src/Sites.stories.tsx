import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AppHeader, AppShell, AppTile, BottomTabs, Button, Card, ColorModeToggle, formatBRL, Gauge, Hero, MasonryGallery, MobileNav, NavBar, PhotoGrid,
  ResponsiveTable, Select, Sidebar, Timeline, WEATHER_LABEL, WeatherIcon, weatherFromWmo, type Photo, type WeatherKind,
} from '@williange/ui';
import { ComboChart, LineChart } from '@williange/ui/charts';
import { useState } from 'react';

const meta: Meta = { title: 'Componentes/Sites e painéis (0.3)' };
export default meta;
const col = { display: 'grid', gap: 24, maxWidth: 880 } as const;

// Fotos de exemplo geradas aqui (sem rede): degradês com a cor do tema, em proporções variadas.
const ph = (w: number, h: number, a: string, b: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${w * 0.72}" cy="${h * 0.3}" r="${Math.min(w, h) * 0.12}" fill="${b}" opacity=".5"/></svg>`)}`;
const PHOTOS: Photo[] = [
  { src: ph(800, 600, '#8c2f45', '#ecc98a'), alt: 'Pôr do sol na praia', caption: 'Praia, 2021', width: 800, height: 600 },
  { src: ph(600, 800, '#2457c5', '#5cc4e6'), alt: 'Cachoeira na Serra', caption: 'Serra gaúcha', width: 600, height: 800 },
  { src: ph(800, 800, '#1f7a4d', '#e3f2ea'), alt: 'Piquenique no parque', width: 800, height: 800 },
  { src: ph(800, 520, '#7347c9', '#b59cff'), alt: 'Show na cidade', caption: 'Primeiro show juntos', width: 800, height: 520 },
  { src: ph(600, 900, '#3d1d26', '#eb94a0'), alt: 'Jantar de noivado', width: 600, height: 900 },
  { src: ph(800, 600, '#8a5a00', '#f2c46b'), alt: 'Viagem pra serra', width: 800, height: 600 },
];
const HERO_IMG = ph(1600, 900, '#3d1d26', '#8c2f45');

const Ico = ({ d }: { d: string }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const IC = {
  home: <Ico d="M3 11l9-7 9 7v9h-6v-6H9v6H3z" />, bulb: <Ico d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z" />,
  film: <Ico d="M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M16 9h4M4 15h4M16 15h4" />, cash: <Ico d="M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />,
  cloud: <Ico d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 9.5a4.25 4.25 0 0 0 0 8.5z" />, gear: <Ico d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 12h2M18 12h2M12 4v2M12 18v2" />,
};
const MENU = [
  { title: 'Casa', items: [{ href: '#geral', label: 'Geral', icon: IC.home }, { href: '#luzes', label: 'Luzes', icon: IC.bulb, badge: 3 }, { href: '#clima', label: 'Clima', icon: IC.cloud }] },
  { title: 'Apps', items: [{ href: '#midia', label: 'Mídia', icon: IC.film }, { href: '#financas', label: 'Finanças', icon: IC.cash }] },
  { items: [{ href: '#ajustes', label: 'Ajustes', icon: IC.gear }] },
];

/** Menu lateral fixo em telas largas, gaveta (MobileNav) e abas fixas embaixo no celular. Largura do menu vem de --ds-size-sidebar. */
export const Painel: StoryObj = {
  name: 'AppShell, Sidebar, MobileNav e BottomTabs',
  render: () => (
    <div style={{ margin: 'calc(-1 * var(--ds-canvas-pad, var(--ds-space-8)))', border: '1px solid var(--ds-color-line)', transform: 'translateZ(0)', minHeight: 560 }}>
      <AppShell
        sidebar={<Sidebar logo={<a href="#geral">Casa</a>} sections={MENU} current="#geral" />}
        header={<AppHeader sticky={false} logo={<span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><MobileNav>{(close) => <Sidebar logo="Casa" sections={MENU} current="#geral" onNavigate={close} />}</MobileNav>Painel da casa</span>} actions={<ColorModeToggle iconOnly />} />}
      >
        <BottomTabs label="Seções da casa" tabs={[
          { value: 'geral', label: 'Geral', icon: IC.home, content: <p className="ds-meta">Resumo: 3 luzes acesas, 24 °C na sala, tudo no ar.</p> },
          { value: 'luzes', label: 'Luzes', icon: IC.bulb, badge: 3, content: <p className="ds-meta">13 luzes em 6 cômodos.</p> },
          { value: 'clima', label: 'Clima', icon: IC.cloud, content: <p className="ds-meta">Previsão da semana.</p> },
          { value: 'midia', label: 'Mídia', icon: IC.film, content: <p className="ds-meta">Jellyfin e downloads.</p> },
        ]} />
      </AppShell>
    </div>
  ),
};

/** Abertura com foto e barra do site por cima (AppHeader variant="overlay"). Título na fonte serif do tema com `serif`. */
export const Abertura: StoryObj = {
  name: 'Hero e AppHeader overlay',
  render: () => (
    <div style={{ display: 'grid', gap: 24, margin: 'calc(-1 * var(--ds-canvas-pad, var(--ds-space-8)))' }}>
      <div style={{ position: 'relative' }}>
        <AppHeader variant="overlay" logo={<a href="#inicio">A&amp;B</a>} nav={<NavBar label="Site" current="#inicio" items={[{ href: '#inicio', label: 'Início' }, { href: '#historia', label: 'História' }, { href: '#fotos', label: 'Fotos' }]} />} />
        <Hero size="md" eyebrow="12 de setembro · Serra" title="Ana & Bruno" subtitle="A nossa história, as fotos e tudo do casamento num lugar só." serif
          image={{ src: HERO_IMG, alt: '' }} actions={<><Button>Confirmar presença</Button><Button variant="secondary" style={{ color: 'inherit' }}>Ver fotos</Button></>} />
      </div>
      <div style={{ padding: '0 var(--ds-canvas-pad, var(--ds-space-8))' }}>
        <Hero size="md" align="start" title="Sem foto, usa o degradê" subtitle="Bom pra páginas internas." />
      </div>
      <div style={{ padding: '0 var(--ds-canvas-pad, var(--ds-space-8)) 24px', display: 'grid', gap: 8 }}>
        <p className="ui-display">Tamanho display</p>
        <p className="ui-serif" style={{ fontSize: 28, margin: 0 }}>Fonte serif de destaque (--ds-font-serif)</p>
      </div>
    </div>
  ),
};

/** Linha do tempo em lista ordenada; `layout="side"` alterna os lados em telas largas. */
export const LinhaDoTempo: StoryObj = {
  name: 'Timeline',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">Timeline</h1>
      <Timeline serif layout="side" headingLevel={2} items={[
        { date: 'Mar 2019', dateTime: '2019-03', title: 'A gente se conheceu', text: 'Numa festa de amigos.' },
        { date: 'Dez 2019', dateTime: '2019-12', title: 'Primeira viagem', text: 'Praia no verão.', image: { src: PHOTOS[0]!.src, alt: 'Praia no verão' } },
        { date: 'Jun 2024', dateTime: '2024-06', title: 'Noivado', highlight: true, text: 'Na Serra, com chuva.' },
        { date: 'Set 2027', dateTime: '2027-09-12', title: 'Casamento' },
      ]} />
    </div>
  ),
};

/** Grade de fotos com recorte igual e galeria em colunas (alturas livres). Tocar abre o lightbox; setas passam. */
export const Fotos: StoryObj = {
  name: 'PhotoGrid e MasonryGallery',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">Fotos</h1>
      <h2 className="ds-h2">PhotoGrid</h2>
      <PhotoGrid photos={PHOTOS} minWidth={140} ratio="4 / 3" />
      <h2 className="ds-h2">MasonryGallery</h2>
      <MasonryGallery photos={PHOTOS} columnWidth={200} />
    </div>
  ),
};

function Filtro() {
  const [cat, setCat] = useState('');
  return (
    <div style={{ maxWidth: 280 }}>
      <Select aria-label="Categoria" value={cat} onValueChange={setCat} options={[{ value: '', label: 'Todas as categorias' }, { value: 'mercado', label: 'Mercado' }, { value: 'casa', label: 'Casa' }]} />
      <p className="ds-meta">Valor escolhido: {cat === '' ? '"" (vazio)' : cat}</p>
    </div>
  );
}
const CONTAS = [
  { id: 'luz', conta: 'Luz', venc: '10/01', valor: 212.4, situacao: 'Paga' },
  { id: 'agua', conta: 'Água', venc: '15/01', valor: 98.1, situacao: 'Aberta' },
  { id: 'net', conta: 'Internet', venc: '20/01', valor: 129.9, situacao: 'Aberta' },
  { id: 'aluguel', conta: 'Aluguel', venc: '05/01', valor: 1800, situacao: 'Paga' },
];
/** Medidor, tabela densa que vira lista em contêiner estreito, linhas com série tracejada e linha de corte, barras + linha. */
export const Dados: StoryObj = {
  name: 'Gauge, ResponsiveTable, LineChart e ComboChart',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">Dados dos painéis</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
        <Gauge label="Umidade da sala" value={64} format={(v) => `${v}%`} target={{ value: 60, label: 'Ideal até 60%' }}
          bands={[{ upTo: 35, tone: 'warning', label: 'Seco' }, { upTo: 60, tone: 'success', label: 'Bom' }, { upTo: 100, tone: 'danger', label: 'Úmido' }]} />
        <Gauge label="Disco do servidor" value={41} format={(v) => `${v}%`} bands={[{ upTo: 70, tone: 'primary' }, { upTo: 90, tone: 'warning', label: 'Enchendo' }, { upTo: 100, tone: 'danger', label: 'Cheio' }]} />
        <Gauge label="Meta de economia" value={1850} max={3000} format={formatBRL} caption="62% da meta" size={200} />
      </div>
      <Card>
        <ResponsiveTable caption="Contas de janeiro" dense rows={CONTAS} rowKey={(r) => r.id} columns={[
          { key: 'conta', header: 'Conta', primary: true },
          { key: 'venc', header: 'Vence', numeric: true },
          { key: 'valor', header: 'Valor', align: 'end', numeric: true, render: (r) => formatBRL(r.valor) },
          { key: 'situacao', header: 'Situação' },
        ]} />
      </Card>
      <div style={{ maxWidth: 360 }}>
        <Card>
          <ResponsiveTable caption="Mesma tabela num contêiner estreito" rows={CONTAS.slice(0, 2)} rowKey={(r) => r.id} columns={[
            { key: 'conta', header: 'Conta', primary: true }, { key: 'venc', header: 'Vence' }, { key: 'valor', header: 'Valor', align: 'end', numeric: true, render: (r) => formatBRL(r.valor) },
          ]} />
        </Card>
      </div>
      <Card>
        <LineChart title="Acerto nos simulados" x="sem" height={220} format={(v) => `${v}%`} reference={{ value: 70, label: 'Corte 70%' }}
          data={[{ sem: 'S1', voce: 58, plano: 60 }, { sem: 'S2', voce: 63, plano: 65 }, { sem: 'S3', voce: 69, plano: 70 }, { sem: 'S4', voce: 74, plano: 74 }, { sem: 'S5', voce: 77, plano: 78 }]}
          series={[{ key: 'voce', label: 'Você' }, { key: 'plano', label: 'Plano', color: 'chart-ref', dashed: true }]} />
      </Card>
      <Card>
        <ComboChart title="Gasto do mês e média" x="mes" height={220} format={formatBRL}
          data={[{ mes: 'ago', gasto: 5400, media: 5600 }, { mes: 'set', gasto: 6100, media: 5700 }, { mes: 'out', gasto: 5200, media: 5600 }, { mes: 'nov', gasto: 5835, media: 5650 }, { mes: 'dez', gasto: 6420, media: 5800 }]}
          bars={[{ key: 'gasto', label: 'Gasto' }]} lines={[{ key: 'media', label: 'Média de 3 meses', color: 'chart-ref', dashed: true }]} />
      </Card>
      <h2 className="ds-h2">Select com opção vazia</h2>
      <Filtro />
    </div>
  ),
};

const KINDS = Object.keys(WEATHER_LABEL) as WeatherKind[];
/** Tile de app com estado (ponto + palavra) e ícones do tempo. weatherFromWmo/weatherFromHA convertem os códigos. */
export const Casa: StoryObj = {
  name: 'AppTile e WeatherIcon',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">Homepage da casa</h1>
      <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
        <li><AppTile name="Home Assistant" description="Luzes e ar" href="#ha" icon={IC.home} status="online" /></li>
        <li><AppTile name="Jellyfin" description="Filmes e séries" href="#jf" external icon={IC.film} status="degraded" /></li>
        <li><AppTile name="Finanças" description="Painel do casal" href="#fin" icon={IC.cash} status="online" /></li>
        <li><AppTile name="Pi-hole" description="Bloqueio de anúncios" icon={IC.gear} status="offline" /></li>
        <li><AppTile name="Planta 3D" description="Sem verificação" href="#planta" icon={IC.bulb} status="unknown" /></li>
      </ul>
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <WeatherIcon kind={weatherFromWmo(2)} size={48} title="" />
          <div><div style={{ fontSize: 28, fontWeight: 700 }}>27 °C</div><div className="ds-meta">{WEATHER_LABEL[weatherFromWmo(2)]} agora</div></div>
        </div>
      </Card>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {KINDS.map((k) => <figure key={k} style={{ margin: 0, display: 'grid', justifyItems: 'center', gap: 4, width: 96 }}><WeatherIcon kind={k} size={32} title="" /><figcaption className="ds-meta" style={{ textAlign: 'center' }}>{WEATHER_LABEL[k]}</figcaption></figure>)}
      </div>
    </div>
  ),
};

/** Rótulos reais podem ser longos; todos os controles precisam continuar legíveis num painel estreito. */
export const RotulosLongos: StoryObj = {
  name: 'Rótulos longos em painel estreito',
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 280 }}>
      <Select aria-label="Categoria detalhada" defaultValue="compras" options={[
        { value: 'compras', label: 'Compras recorrentes e despesas administrativas do mês' },
        { value: 'servicos', label: 'Serviços e manutenção em todos os cômodos da casa' },
      ]} />
      <ResponsiveTable caption="Detalhes da conta" rows={[{ conta: 'Manutenção preventiva do servidor', valor: 'R$ 123.456,78', descricao: 'Serviço de manutenção corretiva e atualização' }]} rowKey={(r) => r.conta} columns={[
        { key: 'conta', header: 'Conta', primary: true }, { key: 'valor', header: 'Valor total acumulado', align: 'end', numeric: true }, { key: 'descricao', header: 'Descrição detalhada' },
      ]} />
      <AppTile name="Monitoramento de dispositivos da casa" description="Estado atualizado em tempo real" status="degraded" href="#monitoramento" icon={IC.gear} />
      <AppTile name="Servidor local sem ícone" description="Relatório das últimas verificações" status="online" href="#servidor" />
    </div>
  ),
};
