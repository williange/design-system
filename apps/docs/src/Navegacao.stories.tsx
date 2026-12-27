import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionItem, AppHeader, Badge, Button, Card, CodeBlock, ColorModeToggle, Disclosure, KeyValueList, NavBar, NumberGrid, SourceList, Steps, TransactionList, TransactionListItem, type GridItemStatus } from '@williange/ui';
import { pistaIcons, PistaLogo } from '@williange/ui/brands/pista';
import { useState } from 'react';

const meta: Meta = { title: 'Componentes/Navegação e estrutura' };
export default meta;
const col = { display: 'grid', gap: 20, maxWidth: 720 } as const;
const I = pistaIcons;
const ITEMS = [
  { href: '#inicio', label: 'Início', icon: <I.home /> }, { href: '#simulado', label: 'Simulado', icon: <I.exam />, badge: 2 },
  { href: '#caminhos', label: 'Caminhos', icon: <I.routes /> }, { href: '#ingles', label: 'Inglês', icon: <I.english /> },
  { href: '#plano', label: 'Plano', icon: <I.plan /> }, { href: '#fontes', label: 'Fontes', icon: <I.source /> },
];
const Brand = ({ children }: { children: React.ReactNode }) => <a href="#inicio" style={{ color: 'inherit', textDecoration: 'none', fontWeight: 800 }}>{children}</a>;

/** Marca, navegação e ações. Em telas estreitas a navegação desce e rola na horizontal. Passe `linkAs={Link}` do Next.js. */
export const Cabecalho: StoryObj = {
  name: 'AppHeader e NavBar',
  render: (_a, ctx) => {
    const app = (ctx?.globals as any)?.app ?? 'somar';
    const logo = app === 'pista' ? <a href="#inicio" aria-label="Pista, início"><PistaLogo /></a> : <Brand>{app === 'somar' ? 'Somar' : 'Prateleira'}</Brand>;
    return (
      <div style={{ display: 'grid', gap: 32, margin: 'calc(-1 * var(--ds-canvas-pad, var(--ds-space-8)))', paddingBottom: 80 }}>
        <AppHeader sticky={false} logo={logo} nav={<NavBar items={ITEMS} current="#simulado" />} actions={<ColorModeToggle iconOnly />} />
        <div style={{ padding: '0 var(--ds-canvas-pad, var(--ds-space-8))', display: 'grid', gap: 20 }}>
          <h1 className="ds-h1">AppHeader e NavBar</h1>
          <NavBar label="Seções do mês" variant="pills" current="#gastos" items={[{ href: '#resumo', label: 'Resumo' }, { href: '#gastos', label: 'Gastos' }, { href: '#metas', label: 'Metas' }]} />
          <p className="ds-meta">No celular, `variant="bottom"` vira a barra fixa embaixo (ícone sobre o texto). Aqui ela aparece em linha pra caber na página.</p>
          <div style={{ position: 'relative', height: 72, border: '1px dashed var(--ds-color-line)', borderRadius: 12, overflow: 'hidden', transform: 'translateZ(0)' }}>
            <NavBar label="Atalhos" variant="bottom" current="#inicio" items={ITEMS.slice(0, 4)} />
          </div>
        </div>
      </div>
    );
  },
};

/** Disclosure pra um bloco; Accordion pra várias seções (cabeçalho h3 com botão). */
export const AbreFecha: StoryObj = {
  name: 'Disclosure e Accordion',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">Disclosure e Accordion</h1>
      <Disclosure title="Dependentes" summary="2 pessoas" defaultOpen>
        <KeyValueList items={[{ label: 'Leo', value: 'Filho, 6 anos' }, { label: 'Djessi', value: 'Cônjuge' }]} />
      </Disclosure>
      <Disclosure variant="plain" title="Por que pedimos isso?">O CPF do dependente é obrigatório na declaração.</Disclosure>
      <Accordion type="single" collapsible defaultValue="rend">
        <AccordionItem level={2} value="rend" title="Rendimentos" summary="R$ 98.400,00">Salário e 13º da Empresa X.</AccordionItem>
        <AccordionItem level={2} value="ded" title="Deduções" summary="R$ 6.120,00">Saúde, previdência e educação.</AccordionItem>
        <AccordionItem level={2} value="bens" title="Bens e direitos" summary="3 itens">Carro, conta corrente e tesouro direto.</AccordionItem>
      </Accordion>
    </div>
  ),
};

/** Lista de lançamentos pro celular. Com conteúdo dentro, a linha abre e fecha. */
export const Lancamentos: StoryObj = {
  name: 'TransactionListItem',
  render: () => (
    <Card style={{ maxWidth: 480 }}>
      <h1 className="ds-h1">Dezembro</h1>
      <TransactionList>
        <TransactionListItem icon={<I.home width={20} height={20} />} title="Aluguel" subtitle="10/12 · Casa" cents={-330000} badges={<Badge tone="info">Recorrente</Badge>}>
          <KeyValueList items={[{ label: 'Conta', value: 'Nubank' }, { label: 'Quem pagou', value: 'Willian' }]} />
        </TransactionListItem>
        <TransactionListItem title="Mercado Cestto" subtitle="08/12 · Mercado" cents={-41237} highlight badges={<Badge tone="warning">A confirmar</Badge>}>
          Lançado pelo extrato. Confirme a categoria.
        </TransactionListItem>
        <TransactionListItem title="Salário" subtitle="05/12 · Renda" cents={912000} />
      </TransactionList>
    </Card>
  ),
};

/** Fundo de painel do tema. O botão anuncia "Copiado". */
export const Codigo: StoryObj = {
  name: 'CodeBlock',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">CodeBlock</h1>
      <CodeBlock title="Terminal" language="sh" code={'pnpm add @williange/ui @williange/tokens'} />
      <CodeBlock language="css" code={'@layer theme, base, ds-ui, components, utilities;\n@import "tailwindcss";'} />
    </div>
  ),
};

/** Etapas numeradas: feita (✓), atual (aria-current="step"), a fazer. */
export const Etapas: StoryObj = {
  name: 'Steps',
  render: () => (
    <div style={{ display: 'grid', gap: 32, maxWidth: 720 }}>
      <h1 className="ds-h1">Steps</h1>
      <Steps current={1} items={[{ title: 'Seus dados', description: 'CPF e endereço' }, { title: 'Rendimentos', description: 'Salário, aluguel, investimentos' }, { title: 'Deduções' }, { title: 'Revisão e envio' }]} />
      <Steps orientation="horizontal" current={2} items={[{ title: 'Banca' }, { title: 'Exame médico' }, { title: 'Curso' }, { title: 'Seleção' }]} />
    </div>
  ),
};

const MAPA: GridItemStatus[] = ['answered', 'answered', 'flagged', 'answered', 'empty', 'answered', 'empty', 'empty', 'flagged', 'empty', 'answered', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty'];
const RES: GridItemStatus[] = ['correct', 'correct', 'incorrect', 'correct', 'correct', 'incorrect', 'correct', 'correct', 'correct', 'correct'];
function Mapa() {
  const [cur, setCur] = useState(4);
  return (
    <div style={col}>
      <h1 className="ds-h1">NumberGrid</h1>
      <NumberGrid aria-label="Mapa das questões" noun="Questão" current={cur} onSelect={setCur} items={MAPA.map((status) => ({ status }))} />
      <p className="ds-meta">Aberta: questão {cur + 1}</p>
      <NumberGrid aria-label="Resultado do simulado" noun="Questão" items={RES.map((status) => ({ status }))} />
    </div>
  );
}
/** Grade pra pular entre questões. Estado em cor + marca (⚑, ✕) + nome falado ("Questão 3, marcada pra revisar"). */
export const MapaQuestoes: StoryObj = { name: 'NumberGrid', render: () => <Mapa /> };

/** Fontes com data. Links avisam que abrem em nova aba. */
export const Fontes: StoryObj = {
  name: 'SourceList',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">SourceList</h1>
      <SourceList items={[
        { title: 'Lei 13.475/2017 (profissão de aeronauta)', href: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13475.htm', publisher: 'Planalto', date: '2026-11-03' },
        { title: 'RBAC 117: gerenciamento de fadiga', publisher: 'ANAC', date: '2026-09-18', note: 'Revisão em consulta pública (exemplo)' },
        { title: 'Edital da banca', publisher: 'ANAC' },
      ]} />
      <Button variant="ghost" size="sm" style={{ justifySelf: 'start' }}>Sugerir fonte</Button>
    </div>
  ),
};
