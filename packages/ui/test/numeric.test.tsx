import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DecimalInput, Field, MoneyInput, QuantityStepper, formatDecimal, parseDecimalInput, stepDecimal, validateDecimalValue } from '../src';
import { expectNoA11yViolations } from './axe';

describe('decimal exato', () => {
  it.each([
    ['1.234,56', '1234.56'], ['1234,56', '1234.56'], ['1234.56', '1234.56'],
    ['.005', '0.005'], [',5', '0.5'], ['12.345.678', '12345678'], ['12.345.678,9', '12345678.9'],
    ['000012,0300', '12.0300'], ['−5,50', '-5.50'], ['-0,00', '0.00'], [' ', null],
    ['9007199254740993000000000,001234567890123456', '9007199254740993000000000.001234567890123456'],
  ])('lê %s como %s sem float', (raw, value) =>
    expect(parseDecimalInput(raw, { precision: 18, allowNegative: true })).toEqual({ valid: true, value }));
  it.each([
    ['1.234', 'ambiguous'], ['0.500', 'ambiguous'], ['12.34,56', 'format'], ['1.2.3', 'format'],
    ['12,', 'format'], ['-', 'format'], ['1,2,3', 'format'], ['1 234,56', 'format'], ['12x', 'format'],
    ['1e3', 'format'], ['R$ 20', 'format'], ['-12', 'negative'], ['0,123', 'precision'],
  ])('recusa %s (%s)', (raw, reason) =>
    expect(parseDecimalInput(raw, { precision: 2 })).toMatchObject({ valid: false, reason }));
  it('diferencia valores canônicos de agrupamento e aplica limites exatos', () => {
    expect(validateDecimalValue('1.234', { precision: 3 })).toEqual({ valid: true, value: '1.234' });
    expect(validateDecimalValue('9007199254740993.01', { min: '9007199254740993.02' })).toMatchObject({ valid: false, reason: 'min' });
    expect(validateDecimalValue('0.100000000000000001', { precision: 18, max: '0.100000000000000000' })).toMatchObject({ valid: false, reason: 'max' });
    expect(validateDecimalValue(null, { required: true })).toMatchObject({ valid: false, reason: 'required' });
    expect(() => parseDecimalInput('1', { precision: 19 })).toThrow(RangeError);
    expect(() => parseDecimalInput('1', { min: '3', max: '2' })).toThrow(RangeError);
    expect(parseDecimalInput('R$ -1234,50', { allowCurrencyPrefix: true, allowNegative: true })).toMatchObject({ valid: true, value: '-1234.50' });
    expect(parseDecimalInput('-R$ 1234,50', { allowCurrencyPrefix: true, allowNegative: true })).toMatchObject({ valid: true, value: '-1234.50' });
    expect(parseDecimalInput('12R$ 2', { allowCurrencyPrefix: true })).toMatchObject({ valid: false, reason: 'format' });
    expect(formatDecimal('9007199254740993.123456789012345678')).toBe('9.007.199.254.740.993,123456789012345678');
    expect(formatDecimal('1234', { minimumFractionDigits: 2 })).toBe('1.234,00');
  });
  it('soma e subtrai em escala decimal, sem atravessar os limites', () => {
    expect(stepDecimal('0.1', '0.2', 1)).toBe('0.3');
    expect(stepDecimal('1.00', '0.1', -1)).toBe('0.90');
    expect(stepDecimal('-0.1', '0.2', 1, { allowNegative: true })).toBe('0.1');
    expect(stepDecimal('9007199254740993.01', '0.01', 1, { precision: 2 })).toBe('9007199254740993.02');
    expect(stepDecimal('0.1', '0.2', -1)).toBeNull();
    expect(stepDecimal('0.9', '0.2', 1, { max: '1' })).toBeNull();
    expect(stepDecimal('0.1', '0', 1)).toBeNull();
  });
});

describe('DecimalInput / MoneyInput', () => {
  it('preserva texto inválido e impede submissão nativa ou valor oculto obsoleto', async () => {
    const changed = vi.fn(), validation = vi.fn(), ref = createRef<HTMLInputElement>();
    function Demo() {
      const [v, setV] = useState<string | null>('1.23');
      return <form aria-label="Teste">
        <Field label="Taxa" hint="Até duas casas" required><DecimalInput ref={ref} value={v} precision={2} name="taxa"
          onValueChange={(next) => { changed(next); setV(next); }} onValidationChange={validation} /></Field>
      </form>;
    }
    render(<Demo />);
    const field = screen.getByLabelText(/Taxa/) as HTMLInputElement;
    const form = screen.getByRole('form') as HTMLFormElement;
    expect(ref.current).toBe(field);
    expect(field).toHaveValue('1,23');
    expect(field).toHaveAccessibleDescription('Até duas casas');
    expect(new FormData(form).get('taxa')).toBe('1.23');
    expect(validation).toHaveBeenLastCalledWith({ valid: true, value: '1.23' });
    fireEvent.change(field, { target: { value: '1.234' } });
    fireEvent.blur(field);
    expect(field).toHaveValue('1.234');
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription(/ambíguo.*Até duas casas/);
    expect(form.checkValidity()).toBe(false);
    expect(new FormData(form).has('taxa')).toBe(false);
    expect(changed).not.toHaveBeenCalled();
    expect(validation).toHaveBeenLastCalledWith(expect.objectContaining({ valid: false, reason: 'ambiguous' }));
    await expectNoA11yViolations();
    fireEvent.change(field, { target: { value: '1234,50' } });
    expect(changed).toHaveBeenLastCalledWith('1234.50');
    fireEvent.blur(field);
    expect(field).toHaveValue('1.234,50');
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('taxa')).toBe('1234.50');
    fireEvent.change(field, { target: { value: '' } });
    expect(form.checkValidity()).toBe(false);
    expect(changed).toHaveBeenCalledTimes(1);
  });
  it('associa o controle canônico a formulário externo e mostra obrigatório após a tentativa', () => {
    render(<><form id="f-numerico" aria-label="Externo" /><Field label="Número" required>
      <DecimalInput name="numero" form="f-numerico" />
    </Field></>);
    const form = screen.getByRole('form') as HTMLFormElement;
    const input = screen.getByLabelText(/Número/);
    expect(input).not.toHaveAttribute('aria-invalid');
    act(() => { expect(form.checkValidity()).toBe(false); });
    expect(input).toHaveAccessibleDescription('Informe um valor.');
    fireEvent.change(input, { target: { value: '10,02' } });
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('numero')).toBe('10.02');
  });
  it('não envia rascunho válido recusado/atrasado pelo consumidor controlado, nem reverte silenciosamente ao desfocar', () => {
    const change=vi.fn(), validation=vi.fn();
    const {rerender}=render(<form aria-label="Teste"><Field label="Valor"><MoneyInput value="1.00" name="valor"
      onValueChange={change} onValidationChange={validation}/></Field></form>);
    const form=screen.getByRole('form') as HTMLFormElement;
    const field=screen.getByLabelText('Valor') as HTMLInputElement;
    expect(new FormData(form).get('valor')).toBe('1.00');
    fireEvent.change(field,{target:{value:'2,35'}});
    expect(change).toHaveBeenLastCalledWith('2.35');
    expect(validation).toHaveBeenLastCalledWith(expect.objectContaining({valid:false,reason:'uncommitted'}));
    expect(new FormData(form).has('valor')).toBe(false);
    expect(form.checkValidity()).toBe(false);
    fireEvent.blur(field);
    expect(field).toHaveValue('2,35');
    expect(field).toHaveAccessibleDescription(/ainda não confirmado/);
    rerender(<form aria-label="Teste"><Field label="Valor"><MoneyInput value="2.35" name="valor"
      onValueChange={change} onValidationChange={validation}/></Field></form>);
    expect(field).toHaveValue('2,35');
    expect(form.checkValidity()).toBe(true);
    expect(validation).toHaveBeenLastCalledWith({valid:true,value:'2.35'});
    expect(new FormData(form).get('valor')).toBe('2.35');
  });
  it('aceita normalização de zeros sem perder o rascunho focado, e envia a string canônica do app', async () => {
    function Demo(){
      const [value,setValue]=useState<string|null>('1');
      return <form aria-label="Teste"><DecimalInput aria-label="Valor" name="valor" value={value}
        onValueChange={next=>setValue(next?.replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'') ?? null)}/></form>;
    }
    render(<Demo/>);
    const form=screen.getByRole('form') as HTMLFormElement, field=screen.getByLabelText('Valor');
    await userEvent.click(field);
    fireEvent.change(field,{target:{value:'2,3500'}});
    expect(field).toHaveValue('2,3500');
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get('valor')).toBe('2.35');
    await userEvent.tab();
    expect(field).toHaveValue('2,35');
  });
  it('não reformata ao digitar, aceita moeda colada, negativa e mantém centavos exatos', async () => {
    const changed = vi.fn();
    render(<Field label="Valor em reais"><MoneyInput defaultValue="9007199254740993.01" allowNegative onValueChange={changed} /></Field>);
    const field = screen.getByLabelText('Valor em reais') as HTMLInputElement;
    expect(field).toHaveValue('9.007.199.254.740.993,01');
    await userEvent.click(field);
    expect(field).toHaveValue('9007199254740993,01');
    fireEvent.change(field, { target: { value: 'R$ -1.234,5' } });
    expect(changed).toHaveBeenLastCalledWith('-1234.5');
    expect(field).toHaveValue('R$ -1.234,5');
    await userEvent.tab();
    expect(field).toHaveValue('-1.234,50');
    await expectNoA11yViolations();
  });
  it('substitui rascunho quando valor controlado muda externamente, respeita Field e desabilitado', async () => {
    const validation = vi.fn();
    const { rerender } = render(<Field label="Valor" error="Reveja"><DecimalInput value="2" aria-describedby="extra" onValidationChange={validation} /></Field>);
    const field = screen.getByLabelText('Valor') as HTMLInputElement;
    expect(field).toBeInvalid();
    expect(validation).toHaveBeenLastCalledWith(expect.objectContaining({ valid: false, reason: 'external' }));
    expect(field).toHaveAccessibleDescription('Reveja');
    fireEvent.change(field, { target: { value: '2,' } });
    rerender(<Field label="Valor"><DecimalInput value="3.5" disabled name="valor" /></Field>);
    expect(field).toHaveValue('3,5');
    expect(field).toBeDisabled();
    expect(field).not.toHaveAttribute('aria-invalid');
    await expectNoA11yViolations();
  });
});

describe('QuantityStepper', () => {
  it('avança e recua com botões e teclas, com precisão e limites', async () => {
    const change = vi.fn();
    render(<Field label="Farinha" hint="Use as setas"><QuantityStepper defaultValue="0.1" min="0" max="0.3" step="0.1" precision={1}
      suffix="kg" decrementLabel="Diminuir farinha" incrementLabel="Aumentar farinha" onValueChange={change} /></Field>);
    const qty = screen.getByRole('textbox', { name: 'Farinha' });
    const plus = screen.getByRole('button', { name: 'Aumentar farinha' });
    const minus = screen.getByRole('button', { name: 'Diminuir farinha' });
    await userEvent.click(plus);
    expect(qty).toHaveValue('0,2');
    expect(change).toHaveBeenLastCalledWith('0.2');
    await userEvent.click(plus);
    expect(qty).toHaveValue('0,3');
    expect(plus).toBeDisabled();
    expect(qty).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(qty).toHaveValue('0,2');
    await userEvent.keyboard('{ArrowUp}');
    expect(qty).toHaveValue('0,3');
    expect(qty).toHaveFocus();
    await userEvent.click(minus);
    expect(qty).toHaveValue('0,2');
    expect(change).toHaveBeenLastCalledWith('0.2');
    await expectNoA11yViolations();
  });
  it('não adivinha texto vazio/fora dos limites e não transforma passo em clamp', async () => {
    render(<Field label="Itens"><QuantityStepper defaultValue="4" max="5" step="2" precision={0} /></Field>);
    const qty = screen.getByLabelText('Itens');
    const plus = screen.getByRole('button', { name: 'Aumentar quantidade' });
    const minus = screen.getByRole('button', { name: 'Diminuir quantidade' });
    expect(plus).toBeDisabled();
    fireEvent.change(qty, { target: { value: '6' } });
    expect(qty).toBeInvalid();
    expect(minus).toBeDisabled();
    fireEvent.change(qty, { target: { value: '' } });
    expect(plus).toBeDisabled();
    expect(minus).toBeDisabled();
    fireEvent.change(qty, { target: { value: '2' } });
    await userEvent.click(minus);
    expect(qty).toHaveValue('0');
    expect(minus).toBeDisabled();
    await expectNoA11yViolations();
  });
  it('readOnly e disabled não permitem ajustes; min inicial explícito', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<QuantityStepper aria-label="Itens" min="1.25" step="0.25" readOnly onValueChange={onValueChange} />);
    const qty = screen.getByLabelText('Itens');
    expect(qty).toHaveValue('1,25');
    expect(screen.getByRole('button', { name: 'Aumentar quantidade' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Diminuir quantidade' })).toBeDisabled();
    act(() => qty.focus());
    await userEvent.keyboard('{ArrowUp}');
    expect(onValueChange).not.toHaveBeenCalled();
    rerender(<QuantityStepper aria-label="Itens" min="1.25" step="0.25" disabled onValueChange={onValueChange} />);
    expect(qty).toBeDisabled();
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
