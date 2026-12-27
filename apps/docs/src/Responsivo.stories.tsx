import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AppHeader, Button, Card, CardHeader, CardTitle, ColorModeToggle, Container, EditableTable, Grid, NavBar, PageHeader, Section, StatCard,
  Tabs, TabsContent, TabsList, TabsTrigger, TransactionTable, formatBRL,
} from '@williange/ui';
import { BarChart } from '@williange/ui/charts';
import { breakpoints, containers } from '@williange/tokens';
import { useState } from 'react';
import { MESES, TX } from './samples';

const meta: Meta = { title: 'Componentes/Layout responsivo' };
export default meta;

const NAV = [{ href: '#resumo', label: 'Resumo' }, { href: '#lancamentos', label: 'Lançamentos' }, { href: '#metas', label: 'Metas' }, { href: '#cartoes', label: 'Cartões' }, { href: '#relatorios', label: 'Relatórios' }];

/** Uma tela inteira com Container: no celular tudo em uma coluna, tabela vira cartões; no 4K o conteúdo para em 1680px e fica centralizado. */
export const Pagina: StoryObj = {
  name: 'Página completa (Container, Grid, PageHeader)',
  render: () => (
    <div className="ds-bleed">
      <AppHeader sticky={false} logo={<strong>Somar</strong>} nav={<NavBar items={NAV} current="#resumo" />} actions={<ColorModeToggle iconOnly />} />
      <Container as="main">
        <Section spacing="tight">
          <PageHeader eyebrow="Dezembro de 2026" title="Resumo do mês" description="Entradas, saídas e o que sobrou. Valores de exemplo."
            actions={<><Button variant="secondary">Exportar</Button><Button>Novo lançamento</Button></>} />
        </Section>
        <Grid min="14rem" maxColumns={4}>
          <StatCard variant="panel" label="Saldo" value={formatBRL(3464.9)} delta={{ value: 0.18, label: 'vs. novembro' }} />
          <StatCard label="Entrou" value={formatBRL(9300)} delta={{ value: 0.02 }} />
          <StatCard label="Saiu" value={formatBRL(5835.1)} delta={{ value: 0.12, upIs: 'bad' }} />
          <StatCard label="Guardado" value={formatBRL(1200)} hint="Meta: R$ 1.500,00" />
        </Grid>
        <Section spacing="tight">
          <Grid min="22rem" maxColumns={2} gap={6}>
            <Card flush>
              <CardHeader><CardTitle as="h2">Lançamentos</CardTitle></CardHeader>
              <TransactionTable rows={TX} caption="Lançamentos de dezembro" hideCaption showTotal onRowClick={() => {}} />
            </Card>
            <Card><BarChart title="Entrou e saiu" x="mes" data={MESES} series={[{ key: 'entrada', label: 'Entrou', color: 'success' }, { key: 'saida', label: 'Saiu', color: 'danger' }]} format={formatBRL} /></Card>
          </Grid>
        </Section>
      </Container>
    </div>
  ),
};

const id = (f: string) => f.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const FICHAS = ['Identificação', 'Dependentes', 'Alimentandos', 'Rendimentos tributáveis', 'Rendimentos isentos', 'Exclusivos na fonte', 'Pagamentos efetuados', 'Doações', 'Bens e direitos', 'Dívidas', 'Resumo'];
/** Muitas abas no celular: a lista rola de lado, a borda desbota do lado que tem mais, e a aba atual é rolada pra ficar à vista (aqui começa em "Bens e direitos"). */
export const AbasQueRolam: StoryObj = {
  name: 'Abas que rolam de lado',
  render: () => <Abas />,
};
function Abas() {
    const [v, setV] = useState('bens-e-direitos');
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <Tabs value={v} onValueChange={setV}>
          <TabsList aria-label="Fichas da declaração">{FICHAS.map((f) => <TabsTrigger key={f} value={id(f)}>{f}</TabsTrigger>)}</TabsList>
          {FICHAS.map((f) => <TabsContent key={f} value={id(f)}>Ficha {f}.</TabsContent>)}
        </Tabs>
        <Tabs defaultValue="doacoes">
          <TabsList variant="pill" aria-label="Fichas (pílula)">{FICHAS.slice(0, 8).map((f) => <TabsTrigger key={f} value={id(f)}>{f}</TabsTrigger>)}</TabsList>
          {FICHAS.slice(0, 8).map((f) => <TabsContent key={f} value={id(f)}>Ficha {f}.</TabsContent>)}
        </Tabs>
      </div>
    );
}

/** layout="auto": tabela quando a caixa tem 640px ou mais, cartões abaixo disso (vale pela largura da caixa, não da tela). */
export const TabelaEmCartoes: StoryObj = {
  name: 'Tabela que vira cartões',
  render: () => <Cartoes />,
};
function Cartoes() {
    const [rows, setRows] = useState([{ id: 'a', nome: 'Leo', parentesco: 'filho', valor: 0 }, { id: 'b', nome: 'Djessi', parentesco: 'conjuge', valor: 128000 }]);
    return (
      <Grid min="18rem" maxColumns={2} gap={6}>
        <Card flush>
          <CardHeader><CardTitle>Caixa estreita: cartões</CardTitle></CardHeader>
          <TransactionTable rows={TX.slice(0, 4)} caption="Lançamentos" hideCaption layout="stack" />
        </Card>
        <Card>
          <EditableTable caption="Dependentes" rows={rows} onRowsChange={setRows} newRow={() => ({ id: String(Date.now()), nome: '', parentesco: '', valor: 0 })}
            columns={[{ key: 'nome', header: 'Nome', required: true }, { key: 'parentesco', header: 'Parentesco', type: 'select', options: [{ value: 'filho', label: 'Filho(a)' }, { value: 'conjuge', label: 'Cônjuge' }] }, { key: 'valor', header: 'Rendimento', type: 'currency' }]} />
        </Card>
      </Grid>
    );
}

/** Larguras e breakpoints dos tokens. Media query não lê var(): use `breakpoints`/`media` do pacote de tokens, o Tailwind ou css/media.css. */
export const Larguras: StoryObj = {
  name: 'Breakpoints e larguras',
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <table className="ds-table">
        <caption className="ds-meta" style={{ textAlign: 'left' }}>Breakpoints (iguais ao Tailwind de sm a 2xl)</caption>
        <thead><tr><th scope="col">Nome</th><th scope="col">A partir de</th></tr></thead>
        <tbody>{Object.entries(breakpoints).map(([k, v]) => <tr key={k}><th scope="row"><code>{k}</code></th><td>{v}px</td></tr>)}</tbody>
      </table>
      {(['narrow', 'content', 'wide'] as const).map((w) => (
        <Container key={w} width={w} flush>
          <div style={{ padding: 12, borderRadius: 8, background: 'var(--ds-color-highlight)', color: 'var(--ds-color-on-highlight)', fontWeight: 700 }}>
            Container {w}: até {containers[w]}px
          </div>
        </Container>
      ))}
    </div>
  ),
};
