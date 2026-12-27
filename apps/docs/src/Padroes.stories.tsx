import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card, CardHeader, CardTitle, EmptyState, StatCard, TransactionTable, formatBRL } from '@williange/ui';
import { BarChart, DonutChart, LineChart } from '@williange/ui/charts';
import { CATEGORIAS, MESES, SIMULADOS, TX } from './samples';

const meta: Meta = { title: 'Componentes/Padrões dos apps' };
export default meta;
const grid = { display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))' } as const;

/** A seta segue o sinal; a cor depende de `upIs` (gasto subir é ruim). Sempre com palavra pra leitor de tela. */
export const CardDeNumero: StoryObj = {
  name: 'Card de número',
  render: () => (
    <div style={grid}>
      <StatCard variant="panel" label="Saldo de dezembro" value={formatBRL(3464.9)} delta={{ value: 0.18, label: 'vs. novembro' }} />
      <StatCard label="Entrou" value={formatBRL(9300)} delta={{ value: 0.02, upIs: 'good' }} />
      <StatCard label="Saiu" value={formatBRL(5835.1)} delta={{ value: 0.12, upIs: 'bad', label: 'vs. novembro' }} hint="Orçamento: R$ 7.000,00" />
      <StatCard label="Itens no estoque" value="48" delta={{ value: 0, upIs: 'neutral' }} />
      <StatCard label="Carregando" value="" loading />
    </div>
  ),
};

export const Tabela: StoryObj = {
  name: 'Tabela de lançamentos',
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 820 }}>
      <Card flush>
        <CardHeader><CardTitle>Lançamentos de dezembro</CardTitle></CardHeader>
        <TransactionTable rows={TX} caption="Lançamentos de dezembro" hideCaption showTotal onRowClick={() => {}} />
      </Card>
      <Card flush><TransactionTable rows={[]} caption="Lançamentos de janeiro" hideCaption /></Card>
    </div>
  ),
};

/** Paleta chart-1..4 do tema, fora da marca. Verde/vermelho (success/danger) só pra entrada/saída/estouro. */
export const Graficos: StoryObj = {
  name: 'Gráfico',
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))' }}>
      <Card><BarChart title="Entrada e saída" description="Últimos 6 meses" x="mes" data={MESES} format={formatBRL}
        series={[{ key: 'entrada', label: 'Entrada', color: 'success' }, { key: 'saida', label: 'Saída', color: 'danger' }]} /></Card>
      <Card><DonutChart title="Gasto por categoria" description="Dezembro" data={CATEGORIAS} format={formatBRL} centerLabel={formatBRL(5835.1)} /></Card>
      <Card><LineChart title="Saída por mês" x="mes" data={MESES} format={formatBRL} series={[{ key: 'saida', label: 'Saída' }]} /></Card>
      <Card><BarChart title="Acertos no último simulado" description="Mínimo pra passar: 14 de 20" x="mat" data={SIMULADOS} series={[{ key: 'acertos', label: 'Acertos' }]} /></Card>
    </div>
  ),
};

export const Vazio: StoryObj = {
  name: 'Estado vazio',
  render: () => (
    <div style={grid}>
      <Card><EmptyState title="Nenhum lançamento ainda" description="Importe o extrato do banco (OFX ou CSV) pra começar." action={<Button>Importar extrato</Button>} /></Card>
      <Card><EmptyState size="compact" title="Nada vencendo" description="Avisamos quando algo ficar perto da validade." /></Card>
    </div>
  ),
};
