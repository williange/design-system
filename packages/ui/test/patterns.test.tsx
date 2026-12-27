import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState, StatCard, TransactionTable, formatBRL, type Transaction } from '../src';
import { BarChart, DonutChart, LineChart, seriesColor } from '../src/charts';
import { expectNoA11yViolations } from './axe';

describe('StatCard', () => {
  it('gasto subindo fica em danger, com seta e palavra', () => {
    const { container } = render(<StatCard label="Gastos" value={formatBRL(5835.1)} delta={{ value: 0.12, upIs: 'bad', label: 'vs. novembro' }} />);
    const d = container.querySelector('.ui-stat__delta')!;
    expect(d).toHaveAttribute('data-tone', 'danger');
    expect(d).toHaveTextContent(/subiu\s*\+12%/);
    expect(d.querySelector('svg')).not.toBeNull();
    expect(screen.getByText('R$ 5.835,10')).toBeInTheDocument();
  });
  it('receita subindo fica em success; zero é neutro', () => {
    const { container } = render(<><StatCard label="Entrou" value="x" delta={{ value: 0.05 }} /><StatCard label="Itens" value="y" delta={{ value: 0 }} /></>);
    const tones = [...container.querySelectorAll('.ui-stat__delta')].map((e) => e.getAttribute('data-tone'));
    expect(tones).toEqual(['success', 'neutral']);
  });
  it('loading mostra esqueleto', () => {
    render(<StatCard label="Saldo" value="R$ 1" loading />);
    expect(screen.getByRole('status', { name: 'Carregando' })).toBeInTheDocument();
    expect(screen.queryByText('R$ 1')).toBeNull();
  });
});

const ROWS: Transaction[] = [
  { id: '1', date: '2026-12-05', description: 'Salário', category: 'Renda', amount: 9120 },
  { id: '2', date: '2026-12-08', description: 'Mercado', category: 'Casa', amount: -412.37, status: { label: 'A confirmar', tone: 'warning' } },
];
describe('TransactionTable', () => {
  it('mostra sinal, cor por classe, data DD/MM e total', async () => {
    render(<TransactionTable rows={ROWS} caption="Lançamentos de dezembro" showTotal />);
    const table = screen.getByRole('table', { name: 'Lançamentos de dezembro' });
    const cells = within(table).getAllByRole('cell');
    expect(cells.map((c) => c.textContent)).toContain('05/12');
    const plus = within(table).getByText('+ R$ 9.120,00');
    const minus = within(table).getByText('− R$ 412,37');
    expect(plus).toHaveClass('ui-tx__amount--in');
    expect(minus).toHaveClass('ui-tx__amount--out');
    expect(within(table).getByText('+ R$ 8.707,63')).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Situação' })).toBeInTheDocument();
    await expectNoA11yViolations();
  });
  it('linha clicável tem botão pro teclado', async () => {
    const fn = vi.fn();
    render(<TransactionTable rows={ROWS} caption="L" onRowClick={fn} />);
    await userEvent.click(screen.getByRole('button', { name: 'Mercado' }));
    expect(fn).toHaveBeenCalledWith(ROWS[1]);
    expect(fn).toHaveBeenCalledOnce();
  });
  it('sem linhas mostra o estado vazio', () => {
    render(<TransactionTable rows={[]} caption="L" />);
    expect(screen.getByText('Nenhum lançamento')).toBeInTheDocument();
  });
});

describe('EmptyState', () => {
  it('título, descrição e ação', () => {
    render(<EmptyState title="Sem itens" description="Adicione o primeiro" action={<button>Adicionar</button>} />);
    expect(screen.getByText('Sem itens')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeInTheDocument();
  });
});

const MESES = [{ mes: 'out', entrada: 9000, saida: 6100 }, { mes: 'nov', entrada: 9120, saida: 5200 }, { mes: 'dez', entrada: 9120, saida: 5835.1 }];
describe('Gráficos', () => {
  it('paleta cicla chart-1..4 e aceita cor de estado', () => {
    expect([0, 1, 2, 3, 4].map((i) => seriesColor(i))).toEqual(['var(--ds-color-chart-1)', 'var(--ds-color-chart-2)', 'var(--ds-color-chart-3)', 'var(--ds-color-chart-4)', 'var(--ds-color-chart-1)']);
    expect(seriesColor(0, 'success')).toBe('var(--ds-color-success)');
  });
  it('BarChart tem figura com título e tabela escondida com os valores formatados', async () => {
    render(<BarChart title="Entrada e saída" x="mes" data={MESES} format={formatBRL} series={[{ key: 'entrada', label: 'Entrada', color: 'success' }, { key: 'saida', label: 'Saída', color: 'danger' }]} />);
    const fig = screen.getByRole('figure', { name: 'Entrada e saída' });
    const table = within(fig).getByRole('table');
    expect(within(table).getByRole('rowheader', { name: 'dez' })).toBeInTheDocument();
    expect(within(table).getByText('R$ 5.835,10')).toBeInTheDocument();
    expect(fig.querySelector('.ui-chart__legend li .ui-chart__swatch')!.getAttribute('style')).toContain('var(--ds-color-success)');
    await expectNoA11yViolations(fig);
  });
  it('LineChart e DonutChart rendem e calculam a fatia', () => {
    render(<>
      <LineChart title="Saldo" x="mes" data={MESES} series={[{ key: 'entrada', label: 'Entrada' }]} />
      <DonutChart title="Por categoria" data={[{ name: 'Casa', value: 750 }, { name: 'Mercado', value: 250 }]} centerLabel="R$ 1.000" />
    </>);
    expect(screen.getByRole('figure', { name: 'Saldo' })).toBeInTheDocument();
    const donut = screen.getByRole('figure', { name: 'Por categoria' });
    expect(within(donut).getByText('Casa · 75%')).toBeInTheDocument();
  });
});
