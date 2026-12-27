import type { Meta, StoryObj } from '@storybook/react-vite';
import { themeNames, type ThemeName } from '@williange/tokens';
import { Badge, Button, Card, Field, Input, StatCard, Switch, Tabs, TabsContent, TabsList, TabsTrigger, formatBRL } from '@williange/ui';
import { BarChart } from '@williange/ui/charts';
import { MESES, SIMULADOS } from './samples';

const meta: Meta = { title: 'Componentes/Temas lado a lado' };
export default meta;

const LABEL: Record<ThemeName, string> = { somar: 'Somar', pista: 'Pista (ANAC)', prateleira: 'Prateleira (estoque)', casal: 'Casal (site do casal)', casa: 'Casa (homepage)' };

function Amostra({ app }: { app: ThemeName }) {
  const stat = {
    somar: <StatCard variant="panel" label="Saldo de dezembro" value={formatBRL(3464.9)} delta={{ value: 0.18, label: 'vs. novembro' }} />,
    pista: <StatCard variant="panel" label="Último simulado" value="61 de 80" delta={{ value: 0.09, label: 'vs. anterior' }} />,
    prateleira: <StatCard variant="panel" label="Abaixo do mínimo" value="4 itens" delta={{ value: 0.33, upIs: 'bad', label: 'vs. semana passada' }} />,
    casal: <StatCard variant="panel" label="Falta pro casamento" value="97 dias" />,
    casa: <StatCard variant="panel" label="Luzes acesas" value="3 de 13" />,
  }[app];
  const chart = app === 'pista'
    ? <BarChart title="Acertos por matéria" x="mat" height={160} data={SIMULADOS} series={[{ key: 'acertos', label: 'Acertos' }]} />
    : <BarChart title={app === 'somar' ? 'Entrada e saída' : 'Compras por mês'} x="mes" height={160} data={MESES.slice(-4)} format={formatBRL}
        series={app === 'somar' ? [{ key: 'entrada', label: 'Entrada', color: 'success' }, { key: 'saida', label: 'Saída', color: 'danger' }] : [{ key: 'saida', label: 'Compras' }]} />;
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {stat}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <Badge tone="success">Em dia</Badge><Badge tone="warning">Vence logo</Badge><Badge tone="danger">Estourou</Badge><Badge tone="info">Abaixo</Badge>
      </div>
      <Tabs defaultValue="a"><TabsList aria-label="Exemplo"><TabsTrigger value="a">Resumo</TabsTrigger><TabsTrigger value="b">Detalhe</TabsTrigger></TabsList><TabsContent value="a">Visão do mês.</TabsContent><TabsContent value="b">Cada lançamento.</TabsContent></Tabs>
      <Field label="Buscar"><Input placeholder="Digite um nome" /></Field>
      <Switch label="Avisos no celular" defaultChecked />
      <Card>{chart}</Card>
      <div style={{ display: 'flex', gap: 8 }}><Button>Salvar</Button><Button variant="secondary">Cancelar</Button></div>
    </div>
  );
}

/** Os mesmos componentes em todos os temas, claro e escuro. Só o atributo data-app/data-theme muda. */
export const Matriz: StoryObj = {
  name: 'Temas × claro/escuro',
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', margin: 'calc(-1 * var(--ds-canvas-pad, var(--ds-space-8)))' }}>
      {themeNames.flatMap((app) => (['light', 'dark'] as const).map((mode) => (
        <section key={app + mode} data-app={app} data-theme={mode} className="ds-canvas" style={{ minHeight: 0, padding: 20 }} aria-label={`${LABEL[app]}, ${mode === 'light' ? 'claro' : 'escuro'}`}>
          <h2 className="ds-h2" style={{ marginTop: 0 }}>{LABEL[app]} · {mode === 'light' ? 'claro' : 'escuro'}</h2>
          <Amostra app={app} />
        </section>
      )))}
    </div>
  ),
};
