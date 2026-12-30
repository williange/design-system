import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, CheckboxGroup, CurrencyInput, DecimalInput, MoneyInput, QuantityStepper, Field, FileInput, FilterChips, RadioGroup, Slider, Textarea, ToggleGroup } from '@williange/ui';
import { useState } from 'react';

const meta: Meta = { title: 'Componentes/Formulários' };
export default meta;
const col = { display: 'grid', gap: 20, maxWidth: 480 } as const;

function Dinheiro() {
  const [c, setC] = useState<number | null>(123456);
  return (
    <div style={col}>
      <h1 className="ds-h1">CurrencyInput</h1>
      <Field label="Valor pago" hint="Aceita 1.234,56, 1234,56 ou 1234.56">
        <CurrencyInput value={c} onValueChange={setC} />
      </Field>
      <p className="ds-meta">Em centavos: <b>{c ?? 'vazio'}</b></p>
      <Field label="Observação" hint="Aparece no recibo">
        <Textarea maxLength={140} showCount autoGrow placeholder="Ex.: consulta de rotina" />
      </Field>
    </div>
  );
}
/** Campo de reais devolve centavos (inteiro) e reescreve no formato pt-BR ao sair. Textarea conta caracteres. */
export const Valores: StoryObj = { name: 'CurrencyInput e Textarea', render: () => <Dinheiro /> };

/** Grupos com título de verdade (fieldset/legend). No `card`, a opção inteira é clicável; certa/errada vem com palavra. */
export const Grupos: StoryObj = {
  name: 'CheckboxGroup e RadioGroup',
  render: () => (
    <div style={{ ...col, maxWidth: 560 }}>
      <h1 className="ds-h1">Grupos de escolha</h1>
      <CheckboxGroup legend="Que rendimentos você teve em 2026?" description="Marque todos que se aplicam" columns={2} defaultValue={['clt']}
        options={[{ value: 'clt', label: 'Salário (CLT)' }, { value: 'alug', label: 'Aluguel' }, { value: 'inv', label: 'Investimentos', description: 'Ações, FIIs, renda fixa' }, { value: 'pj', label: 'Serviços como PJ' }]} />
      <RadioGroup legend="Forma de tributação" defaultValue="simpl"
        options={[{ value: 'simpl', label: 'Simplificada', description: 'Desconto padrão de 20%' }, { value: 'compl', label: 'Completa', description: 'Deduções comprovadas' }]} />
      <RadioGroup variant="card" legend="Questão 4. Qual lei regula a profissão de aeronauta?" defaultValue="b"
        options={[{ value: 'a', label: 'Lei 7.565/1986', prefix: 'A' }, { value: 'b', label: 'Lei 13.475/2017', prefix: 'B', status: 'correct' }, { value: 'c', label: 'Lei 11.182/2005', prefix: 'C' }, { value: 'd', label: 'RBAC 117', prefix: 'D', status: 'incorrect', description: 'Trata de fadiga, não da profissão.' }]} />
    </div>
  ),
};

function Toggles() {
  const [f, setF] = useState<string[]>([]);
  return (
    <div style={col}>
      <h1 className="ds-h1">ToggleGroup e FilterChips</h1>
      <ToggleGroup type="single" aria-label="Período" defaultValue="mes" options={[{ value: 'mes', label: 'Mês' }, { value: 'tri', label: 'Trimestre' }, { value: 'ano', label: 'Ano' }]} />
      <FilterChips aria-label="Matérias" allOption="Todas" value={f} onValueChange={setF}
        options={[{ value: 'rpa', label: 'RPA', count: 120 }, { value: 'ess', label: 'ESS', count: 96 }, { value: 'pso', label: 'Primeiros socorros', count: 80 }, { value: 'cgr', label: 'Gerais', count: 64 }]} />
      <p className="ds-meta">Filtro: {f.length ? f.join(', ') : 'todas'}</p>
      <ToggleGroup type="single" variant="chips" size="sm" aria-label="Situação" allOption="Todos" options={[{ value: 'ok', label: 'Em dia' }, { value: 'falta', label: 'Falta' }]} />
    </div>
  );
}
/** Botões com aria-pressed. Com `allOption`, "Todas" fica marcada quando nada está filtrado. */
export const Alternancia: StoryObj = { name: 'ToggleGroup e FilterChips', render: () => <Toggles /> };

/** Setas, PageUp/PageDown, Home/End. O valor vai como texto pro leitor de tela. */
export const Deslizante: StoryObj = {
  name: 'Slider',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">Slider</h1>
      <Slider label="Questões no simulado" min={5} max={60} step={5} defaultValue={20} formatValue={(v) => `${v} questões`} minLabel="5" maxLabel="60" />
      <Slider label="Reserva de emergência" min={0} max={12} defaultValue={6} formatValue={(v) => `${v} meses`} />
    </div>
  ),
};

/** Clique, teclado (Tab até "Escolher arquivo") ou arrastar. Recusa arquivo acima do limite com mensagem. */
export const Arquivo: StoryObj = {
  name: 'FileInput',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">FileInput</h1>
      <Field label="Informe de rendimentos">
        <FileInput accept="application/pdf,image/*" multiple maxSize={10 * 1024 * 1024} hint="PDF ou foto, até 10 MB" />
      </Field>
    </div>
  ),
};

function ControlesNumericos() {
  const [taxa, setTaxa] = useState<string | null>('0.123456');
  const [valor, setValor] = useState<string | null>('1250.50');
  const [quantidade, setQuantidade] = useState<string | null>('1.25');
  const [enviado, setEnviado] = useState('');
  return (
    <form style={col} onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      setEnviado(`Taxa ${data.get('taxa')} · valor ${data.get('valor')} · quantidade ${data.get('quantidade')}`);
    }}>
      <h1 className="ds-h1">Campos numéricos exatos</h1>
      <Field label="Taxa de conversão" required hint="Até 6 casas, sem arredondamento.">
        <DecimalInput name="taxa" value={taxa} onValueChange={setTaxa} precision={6} min="0" />
      </Field>
      <Field label="Valor em reais" required hint="Aceita 1234,56 ou R$ 1.234,56.">
        <MoneyInput name="valor" value={valor} onValueChange={setValor} allowNegative />
      </Field>
      <Field label="Quantidade de farinha" hint="De 0 a 5 kg; ajuste de 0,25. Use +/− ou as setas do teclado.">
        <QuantityStepper name="quantidade" value={quantidade} onValueChange={setQuantidade} precision={2} min="0" max="5" step="0.25" suffix="kg"
          decrementLabel="Diminuir farinha" incrementLabel="Aumentar farinha" />
      </Field>
      <Field label="Quantidade bloqueada" hint="O valor permanece visível, mas não é editável.">
        <QuantityStepper disabled defaultValue="2" precision={0} />
      </Field>
      <Button type="submit">Conferir valores</Button>
      <p className="ds-meta" aria-live="polite">{enviado || 'Os dados são exemplos e ficam no navegador.'}</p>
    </form>
  );
}
/** Entrada decimal textual, dinheiro e quantidade com limite; todos preservam a precisão na API. */
export const Numericos: StoryObj = { name: 'DecimalInput, MoneyInput e QuantityStepper', render: () => <ControlesNumericos /> };
