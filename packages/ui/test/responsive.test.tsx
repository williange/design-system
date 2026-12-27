import { render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Container, EditableTable, Grid, PageHeader, Section, Stack, Tabs, TabsContent, TabsList, TabsTrigger, TransactionTable, useBreakpoint, useMediaQuery, Button } from '../src';
import { expectNoA11yViolations } from './axe';

const rows = [
  { id: '1', date: '2026-12-05', description: 'Salário', category: 'Renda', amount: 850000, status: { label: 'Pago', tone: 'success' as const } },
  { id: '2', date: '2026-12-08', description: 'Mercado', category: 'Casa', amount: -32150 },
];

describe('layout responsivo', () => {
  it('Container: largura escolhida vira classe; padrão é content', () => {
    const { container } = render(<><Container data-testid="a">x</Container><Container width="wide" as="main" flush>y</Container></>);
    expect(container.querySelector('.ui-container')?.className).toBe('ui-container');
    const main = container.querySelector('main')!;
    expect(main.className).toContain('ui-container--wide');
    expect(main.className).toContain('ui-container--flush');
  });
  it('Grid: mínimo, máximo de colunas e espaço viram variáveis CSS', () => {
    const { container } = render(<Grid min="14rem" maxColumns={4} gap={6}><div /></Grid>);
    const g = container.firstElementChild as HTMLElement;
    expect(g.style.getPropertyValue('--ui-grid-min')).toBe('14rem');
    expect(g.style.getPropertyValue('--ui-grid-cols')).toBe('4');
    expect(g.style.getPropertyValue('--ui-grid-gap')).toBe('var(--ds-space-6)');
  });
  it('PageHeader, Section e Stack sem violação de acessibilidade', async () => {
    render(<Container as="main"><PageHeader eyebrow="Dezembro" title="Resumo" description="Entradas e saídas" actions={<Button>Novo</Button>} />
      <Section><Stack gap={2}><p>a</p><p>b</p></Stack></Section></Container>);
    expect(screen.getByRole('heading', { level: 1, name: 'Resumo' })).toBeTruthy();
    await expectNoA11yViolations();
  });
});

describe('tabelas que viram cartões', () => {
  it('TransactionTable auto: classe de container query e papéis de tabela explícitos', async () => {
    const { container } = render(<TransactionTable caption="Dezembro" rows={rows} showTotal onRowClick={() => {}} />);
    const t = container.querySelector('table')!;
    expect(t.className).toContain('ui-tx--auto');
    expect(t.getAttribute('role')).toBe('table');
    expect(screen.getAllByRole('columnheader')).toHaveLength(5);
    expect(container.querySelector('.ui-tx__status')).toBeTruthy();
    expect(screen.getByRole('rowheader', { name: 'Total' })).toBeTruthy();
    await expectNoA11yViolations();
  });
  it('TransactionTable layout="table" mantém a tabela nativa', () => {
    const { container } = render(<TransactionTable caption="Dezembro" rows={rows} layout="table" />);
    const t = container.querySelector('table')!;
    expect(t.className).not.toMatch(/ui-tx--/);
    expect(t.hasAttribute('role')).toBe(false);
  });
  it('EditableTable: cada célula leva o nome da coluna pra virar rótulo no cartão', async () => {
    function T() {
      const [r, setR] = useState([{ id: 'a', nome: 'Leo', valor: 1000 }]);
      return <EditableTable caption="Dependentes" layout="stack" rows={r} onRowsChange={setR} newRow={() => ({ id: 'b', nome: '', valor: 0 })}
        columns={[{ key: 'nome', header: 'Nome' }, { key: 'valor', header: 'Valor', type: 'currency' }]} footer={{ valor: 'R$ 10,00' }} />;
    }
    const { container } = render(<T />);
    expect(container.querySelector('table')!.className).toContain('ui-etable--stack');
    expect([...container.querySelectorAll('tbody td[data-label]')].map((td) => td.getAttribute('data-label'))).toEqual(['Nome', 'Valor']);
    await expectNoA11yViolations();
  });
});

describe('abas que rolam de lado', () => {
  it('TabsList ganha ui-scroll-x (desbotado na borda) e continua acessível', async () => {
    render(<Tabs defaultValue="c"><TabsList aria-label="Fichas">{['a', 'b', 'c'].map((v) => <TabsTrigger key={v} value={v}>Ficha {v}</TabsTrigger>)}</TabsList>{['a', 'b', 'c'].map((v) => <TabsContent key={v} value={v}>Conteúdo {v}</TabsContent>)}</Tabs>);
    expect(screen.getByRole('tablist').className).toContain('ui-scroll-x');
    await expectNoA11yViolations();
  });
});

describe('hooks', () => {
  it('useMediaQuery e useBreakpoint funcionam sem matchMedia (jsdom/SSR)', () => {
    function P() { const m = useMediaQuery('(min-width: 40rem)', true); const b = useBreakpoint(); return <p>{String(m)} {b}</p>; }
    render(<P />);
    expect(screen.getByText(/true|false/)).toBeTruthy();
  });
});
