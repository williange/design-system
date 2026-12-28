import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  AppShell, AppTile, BottomTabs, Gauge, Hero, MasonryGallery, MobileNav, PhotoGrid, ResponsiveTable, Select, Sidebar, Timeline, WeatherIcon,
  weatherFromHA, weatherFromWmo, AppHeader, NavBar,
} from '../src';
import { ComboChart, LineChart } from '../src/charts';
import { expectNoA11yViolations } from './axe';

const items = [{ href: '/', label: 'Início' }, { href: '/fotos', label: 'Fotos', badge: 3 }, { href: '/casa', label: 'Casa' }];
const photos = [
  { src: 'a.jpg', alt: 'Praia no verão', caption: 'Praia, 2021' },
  { src: 'b.jpg', alt: 'Serra gaúcha' },
  { src: 'c.jpg', alt: 'Casamento' },
];

describe('Sidebar e MobileNav', () => {
  it('marca a tela atual, agrupa por seção e chama onNavigate', async () => {
    const nav = vi.fn();
    render(<Sidebar logo="Casa" current="/fotos" onNavigate={nav} sections={[{ title: 'Principal', items }, { items: [{ href: '/ajustes', label: 'Ajustes' }] }]} />);
    const menu = screen.getByRole('navigation', { name: 'Menu' });
    expect(within(menu).getByRole('link', { name: /Fotos/ })).toHaveAttribute('aria-current', 'page');
    expect(within(menu).getByRole('link', { name: 'Início' })).not.toHaveAttribute('aria-current');
    expect(screen.getByText('Principal')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Ajustes' }));
    expect(nav).toHaveBeenCalledOnce();
    await expectNoA11yViolations();
  });

  it('gaveta abre pelo botão, tem título e fecha ao navegar', async () => {
    render(<MobileNav>{(close) => <Sidebar sections={[{ items }]} onNavigate={close} />}</MobileNav>);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
    const dlg = screen.getByRole('dialog', { name: 'Menu' });
    expect(within(dlg).getByRole('link', { name: 'Casa' })).toBeInTheDocument();
    await expectNoA11yViolations(dlg);
    await userEvent.click(within(dlg).getByRole('link', { name: 'Casa' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('AppShell, Hero e AppHeader overlay', () => {
  it('monta menu, topo, conteúdo e abas', async () => {
    const { container } = render(
      <AppShell sidebar={<Sidebar sections={[{ items }]} />} header={<AppHeader logo="Casa" />} bottomNav={<NavBar variant="bottom" items={items} current="/" label="Atalhos" />}>
        <h1>Painel</h1>
      </AppShell>,
    );
    expect(container.firstChild).toHaveClass('ui-shell--sidebar', 'ui-shell--bottom');
    expect(screen.getByRole('main')).toHaveTextContent('Painel');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    await expectNoA11yViolations();
  });

  it('abertura com foto tem h1, alt e véu; sem foto usa o degradê', async () => {
    const { container, rerender } = render(<Hero eyebrow="03 · 04 · 2027" title="Ana & Bruno" subtitle="Nossa história" image={{ src: 'capa.jpg', alt: 'Nós dois na praia' }} serif />);
    expect(screen.getByRole('heading', { level: 1, name: 'Ana & Bruno' })).toHaveClass('ui-hero__title--serif');
    expect(screen.getByAltText('Nós dois na praia')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('ui-hero--photo');
    await expectNoA11yViolations();
    rerender(<Hero title="Casa" />);
    expect(container.firstChild).toHaveClass('ui-hero--plain');
  });

  it('AppHeader overlay não fica preso no topo', () => {
    const { container } = render(<AppHeader logo="W&D" variant="overlay" />);
    expect(container.firstChild).toHaveClass('ui-header--overlay');
    expect(container.firstChild).not.toHaveClass('ui-header--sticky');
  });
});

describe('BottomTabs', () => {
  it('troca o conteúdo pelas abas e usa o teclado das Tabs', async () => {
    const fn = vi.fn();
    render(<BottomTabs onValueChange={fn} tabs={[
      { value: 'geral', label: 'Geral', content: <p>Resumo da casa</p> },
      { value: 'luzes', label: 'Luzes', badge: 2, content: <p>13 luzes</p> },
    ]} />);
    expect(screen.getByRole('tablist', { name: 'Seções' })).toBeInTheDocument();
    expect(screen.getByText('Resumo da casa')).toBeVisible();
    await userEvent.click(screen.getByRole('tab', { name: /Luzes/ }));
    expect(fn).toHaveBeenCalledWith('luzes');
    expect(screen.getByText('13 luzes')).toBeInTheDocument();
    await expectNoA11yViolations();
  });
});

describe('Gauge', () => {
  it('é um meter com valor em texto, faixa e meta', async () => {
    render(<Gauge label="Umidade da sala" value={72} format={(v) => `${v}%`} target={{ value: 60, label: 'Ideal até 60%' }}
      bands={[{ upTo: 40, tone: 'warning', label: 'Seco' }, { upTo: 60, tone: 'success', label: 'Bom' }, { upTo: 100, tone: 'danger', label: 'Úmido' }]} />);
    const m = screen.getByRole('meter', { name: 'Umidade da sala' });
    expect(m).toHaveAttribute('aria-valuenow', '72');
    expect(m).toHaveAttribute('aria-valuetext', '72%, Úmido');
    expect(screen.getByText('Ideal até 60%')).toBeInTheDocument();
    expect(m.closest('.ui-gauge')).toHaveClass('ui-gauge--danger');
    await expectNoA11yViolations();
  });
  it('valor fora da faixa não quebra o arco', () => {
    const { container } = render(<Gauge label="Disco" value={130} max={100} />);
    expect(container.querySelector('.ui-gauge__value')).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Disco' })).toHaveAttribute('aria-valuenow', '100');
  });
});

describe('ResponsiveTable', () => {
  type R = { id: string; nome: string; valor: number };
  const rows: R[] = [{ id: '1', nome: 'Luz', valor: 120 }, { id: '2', nome: 'Água', valor: 80 }];
  it('mantém a tabela com caption, cabeçalho de linha e rótulos pro modo lista', async () => {
    render(<ResponsiveTable caption="Contas de dezembro" rows={rows} rowKey={(r) => r.id}
      columns={[{ key: 'nome', header: 'Conta', primary: true }, { key: 'valor', header: 'Valor', align: 'end', numeric: true, render: (r) => `R$ ${r.valor}` }, { key: 'id', header: 'Id', hideOnList: true }]} />);
    const t = screen.getByRole('table', { name: 'Contas de dezembro' });
    expect(within(t).getByRole('rowheader', { name: 'Luz' })).toBeInTheDocument();
    const cell = within(t).getByRole('cell', { name: 'R$ 120' });
    expect(cell).toHaveAttribute('data-label', 'Valor');
    expect(cell).toHaveAttribute('data-numeric');
    await expectNoA11yViolations();
  });
  it('mostra o vazio', () => {
    render(<ResponsiveTable caption="Nada" rows={[]} rowKey={(_, i) => i} columns={[{ key: 'a', header: 'A' }]} empty="Sem contas" />);
    expect(screen.getByText('Sem contas')).toBeInTheDocument();
  });
});

describe('Timeline', () => {
  it('é uma lista ordenada com data legível por máquina', async () => {
    render(<Timeline serif layout="side" items={[{ date: 'Mar 2019', dateTime: '2019-03', title: 'A gente se conheceu' }, { date: 'Set 2027', title: 'Casamento', highlight: true, image: { src: 'x.jpg', alt: 'Igreja' } }]} />);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(screen.getByText('Mar 2019')).toHaveAttribute('dateTime', '2019-03');
    expect(screen.getByRole('heading', { name: 'Casamento' }).closest('li')).toHaveAttribute('data-highlight');
    await expectNoA11yViolations();
  });
});

describe('Fotos', () => {
  it('PhotoGrid abre o lightbox, passa com seta e fecha com Esc', async () => {
    render(<PhotoGrid photos={photos} ratio="4 / 3" />);
    await userEvent.click(screen.getByRole('button', { name: 'Ampliar: Praia no verão' }));
    const dlg = screen.getByRole('dialog', { name: 'Foto 1 de 3: Praia no verão' });
    expect(within(dlg).getByText('Praia, 2021')).toBeInTheDocument();
    await expectNoA11yViolations(dlg);
    await userEvent.click(within(dlg).getByRole('button', { name: 'Próxima foto' }));
    expect(screen.getByRole('dialog', { name: 'Foto 2 de 3: Serra gaúcha' })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowLeft' });
    expect(screen.getByRole('dialog', { name: /Foto 1 de 3/ })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowLeft' });
    expect(screen.getByRole('dialog', { name: /Foto 3 de 3/ })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it.each([PhotoGrid, MasonryGallery])('devolve o foco ao botão original após trocar de foto e fechar', async (Gallery) => {
    render(<Gallery photos={photos} />);
    const opener = screen.getByRole('button', { name: 'Ampliar: Serra gaúcha' });
    expect(opener).toHaveAttribute('aria-haspopup', 'dialog');
    opener.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('dialog', { name: /Foto 3 de 3/ })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(opener).toHaveFocus());
  });
  it('MasonryGallery sem lightbox mostra só as imagens', async () => {
    render(<MasonryGallery photos={photos} lightbox={false} columnWidth={200} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getAllByRole('img')).toHaveLength(3);
    await expectNoA11yViolations();
  });
});

describe('AppTile e WeatherIcon', () => {
  it('tile de app é link, mostra estado em palavra e avisa nova aba', async () => {
    render(<ul><li><AppTile name="Jellyfin" description="Filmes" href="http://pi:8096" external status="online" /></li><li><AppTile name="Pi-hole" status="offline" /></li></ul>);
    const a = screen.getByRole('link', { name: /Jellyfin/ });
    expect(a).toHaveAttribute('target', '_blank');
    expect(a).toHaveTextContent('No ar');
    expect(a).toHaveTextContent('abre em nova aba');
    expect(screen.getByText('Fora do ar')).toBeInTheDocument();
    expect(screen.getByText('Fora do ar').closest('.ui-apptile')).not.toHaveClass('ui-apptile--icon');
    await expectNoA11yViolations();
  });
  it.each([[0, true, 'clear'], [0, false, 'clear-night'], [2, true, 'partly-cloudy'], [3, true, 'cloudy'], [45, true, 'fog'], [53, true, 'drizzle'], [61, true, 'rain'], [65, true, 'heavy-rain'], [81, true, 'rain'], [73, true, 'snow'], [95, true, 'storm']] as const)(
    'WMO %i (dia %s) → %s', (code, day, kind) => expect(weatherFromWmo(code, day)).toBe(kind));
  it('estados do Home Assistant viram ícone', () => {
    expect(weatherFromHA('partlycloudy')).toBe('partly-cloudy');
    expect(weatherFromHA('pouring')).toBe('heavy-rain');
    expect(weatherFromHA('inventado')).toBe('cloudy');
    expect(weatherFromHA('constructor')).toBe('cloudy');
    expect(weatherFromHA('__proto__')).toBe('cloudy');
  });
  it('ícone tem nome em português ou some se houver texto ao lado', async () => {
    render(<div><WeatherIcon kind="rain" /><span><WeatherIcon kind="clear" title="" /> Céu limpo</span></div>);
    expect(screen.getByRole('img', { name: 'Chuva' })).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(1);
    await expectNoA11yViolations();
  });
});

describe('Select com valor vazio (correção 0.3)', () => {
  it('aceita opção "" e devolve "" ao escolher', async () => {
    const fn = vi.fn();
    const { container } = render(
      <form><Select aria-label="Categoria" name="cat" defaultValue="mercado" onValueChange={fn}
        options={[{ value: '', label: 'Todas' }, { value: 'mercado', label: 'Mercado' }]} /></form>,
    );
    const hidden = () => container.querySelector('input[type="hidden"][name="cat"]') as HTMLInputElement;
    expect(hidden().value).toBe('mercado');
    await userEvent.click(screen.getByRole('combobox', { name: 'Categoria' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Todas' }));
    expect(fn).toHaveBeenLastCalledWith('');
    expect(screen.getByRole('combobox')).toHaveTextContent('Todas');
    expect(hidden().value).toBe('');
  });
  it('vazio sem opção vazia preserva o placeholder', () => {
    render(<Select aria-label="Categoria" value="" placeholder="Escolha" options={[{ value: 'mercado', label: 'Mercado' }]} />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Escolha');
    expect(screen.getByRole('combobox')).toHaveAttribute('data-placeholder');
  });
  it('a opção vazia não colide com um valor legítimo igual ao marcador interno', async () => {
    const fn = vi.fn();
    render(<Select aria-label="Categoria" defaultValue="" onValueChange={fn}
      options={[{ value: '', label: 'Todas' }, { value: '__ds-empty__', label: 'Valor real' }]} />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Todas');
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(await screen.findByRole('option', { name: 'Valor real' }));
    expect(fn).toHaveBeenLastCalledWith('__ds-empty__');
    expect(screen.getByRole('combobox')).toHaveTextContent('Valor real');
  });
  it('não envia valor desabilitado e associa o input escondido ao formulário externo', () => {
    const options = [{ value: '', label: 'Todas' }, { value: 'mercado', label: 'Mercado' }];
    const { container, rerender } = render(<><form id="externo" /><Select form="externo" aria-label="Categoria" name="cat" defaultValue="" options={options} /></>);
    const formEl = () => container.querySelector('form')!;
    expect(new FormData(formEl()).get('cat')).toBe('');
    rerender(<><form id="externo" /><Select form="externo" aria-label="Categoria" name="cat" defaultValue="" options={options} disabled /></>);
    expect(new FormData(formEl()).has('cat')).toBe(false);
  });
  it('controlado com "" mostra a opção vazia, não o placeholder', () => {
    render(<Select aria-label="Mês" value="" placeholder="Escolha" options={[{ value: '', label: 'Todos os meses' }, { value: '12', label: 'Dezembro' }]} />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Todos os meses');
  });
});

describe('Gráficos 0.3', () => {
  const data = [{ m: 'out', real: 70, meta: 75, ant: 60 }, { m: 'nov', real: 74, meta: 75, ant: 66 }, { m: 'dez', real: 81, meta: 75, ant: 70 }];
  it('LineChart: várias séries, tracejada na legenda e linha de corte na descrição; tabela fica num bloco escondido', async () => {
    const { container } = render(<LineChart title="Acerto" data={data} x="m" reference={{ value: 70, label: 'Corte 70%' }}
      series={[{ key: 'real', label: 'Você' }, { key: 'ant', label: 'Mês anterior', color: 'chart-ref', dashed: true }]} />);
    expect(screen.getByText('Linha tracejada: Corte 70%')).toBeInTheDocument();
    expect(container.querySelector('.ui-chart__swatch--dashed')).toBeInTheDocument();
    const wrap = container.querySelector('.ui-chart__data')!;
    expect(wrap).toHaveClass('ui-sr-only');
    expect(within(wrap as HTMLElement).getByRole('columnheader', { name: 'Mês anterior' })).toBeInTheDocument();
    await expectNoA11yViolations();
  });
  it('ComboChart junta barras e linhas na mesma tabela', () => {
    render(<ComboChart title="Gasto" data={data} x="m" bars={[{ key: 'real', label: 'Gasto' }]} lines={[{ key: 'meta', label: 'Orçamento', dashed: true, color: 'chart-ref' }]} />);
    const t = screen.getByRole('table');
    expect(within(t).getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['m', 'Gasto', 'Orçamento']);
  });
});

describe('styles.css 0.3', () => {
  const css = fs.readFileSync(path.join(__dirname, '../src/styles.css'), 'utf8');
  it('o gráfico contém a tabela escondida (não estica a página)', () => {
    expect(css).toMatch(/\.ui-chart\s*\{[^}]*position:\s*relative/);
    expect(css).toMatch(/\.ui-chart__data table\s*\{[^}]*width:\s*1px/);
  });
  it('tabela responsiva usa container query e o menu usa o token de largura', () => {
    expect(css).toMatch(/\.ui-rtable\s*\{[^}]*container-type:\s*inline-size/);
    expect(css).toMatch(/@container \(max-width: 560px\)/);
    expect(css).toMatch(/width:\s*var\(--ds-size-sidebar\)/);
  });
});

