import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Button, Checkbox, Field, Input, Select, Switch } from '@williange/ui';
import { useState } from 'react';

const meta: Meta = { title: 'Componentes/Base' };
export default meta;
const Row = ({ children }: { children: React.ReactNode }) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>{children}</div>;

/** Quatro variantes e três tamanhos. `md` e `lg` têm 44 px ou mais de altura (alvo de toque). */
export const Botoes: StoryObj = {
  name: 'Button',
  render: () => (
    <div style={{ display: 'grid', gap: 20 }}>
      <h1 className="ds-h1">Button</h1>
      <Row><Button>Salvar</Button><Button variant="secondary">Cancelar</Button><Button variant="ghost">Ver detalhes</Button><Button variant="danger">Apagar</Button></Row>
      <Row><Button size="sm">Pequeno</Button><Button size="md">Médio</Button><Button size="lg">Grande</Button></Row>
      <Row><Button loading>Salvar</Button><Button disabled>Desabilitado</Button><Button asChild variant="secondary"><a href="#exemplo">Link com cara de botão</a></Button></Row>
      <div style={{ maxWidth: 360 }}><Button block size="lg">Começar simulado</Button></div>
    </div>
  ),
};

function Formulario() {
  const [valor, setValor] = useState('');
  const erro = valor !== '' && !/^\d+(,\d{1,2})?$/.test(valor) ? 'Use só números, com vírgula pros centavos' : undefined;
  return (
    <form style={{ display: 'grid', gap: 16, maxWidth: 420 }} onSubmit={(e) => e.preventDefault()}>
      <h1 className="ds-h1">Formulário</h1>
      <Field label="Descrição" hint="Como aparece no extrato" required>
        <Input placeholder="Ex.: Mercado Cestto" />
      </Field>
      <Field label="Valor" error={erro}>
        <Input prefix="R$" inputMode="decimal" placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} />
      </Field>
      <Field label="Categoria">
        <Select options={[{ value: 'mercado', label: 'Mercado' }, { value: 'casa', label: 'Casa' }, { value: 'transporte', label: 'Transporte' }, { value: 'saude', label: 'Saúde', disabled: true }]} />
      </Field>
      <Checkbox label="Lançamento recorrente" description="Repete todo mês no mesmo dia" />
      <Checkbox label="Selecionar todos" checked="indeterminate" />
      <Switch label="Avisar quando passar do orçamento" description="Notificação no celular" defaultChecked />
      <Switch label="Modo offline" disabled />
      <Row><Button type="submit">Salvar lançamento</Button><Button variant="secondary" type="reset">Limpar</Button></Row>
    </form>
  );
}
/** Field liga rótulo, dica e erro ao controle (aria-describedby, aria-invalid). Digite letras no Valor pra ver o erro. */
export const Formularios: StoryObj = { name: 'Input, Select, Checkbox, Switch', render: () => <Formulario /> };

/** Estado sempre com ícone e palavra, nunca só cor. */
export const Selos: StoryObj = {
  name: 'Badge',
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <h1 className="ds-h1">Badge</h1>
      <Row>
        <Badge tone="success">Em dia</Badge><Badge tone="warning">Vence logo</Badge><Badge tone="danger">Estourou</Badge>
        <Badge tone="info">Abaixo do mínimo</Badge><Badge>Rascunho</Badge><Badge tone="brand">Novo</Badge>
      </Row>
      <p className="ds-meta">No Prateleira, success aponta pro cinza "Em dia" (verde fica só na marca). Os pares *-bg/* passam no teste de contraste dos tokens.</p>
    </div>
  ),
};
