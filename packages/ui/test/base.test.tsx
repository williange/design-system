import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Badge, Button, Checkbox, Field, Input, Select, Switch } from '../src';
import { expectNoA11yViolations } from './axe';

describe('Button', () => {
  it('é type="button" por padrão e dispara onClick', async () => {
    const fn = vi.fn();
    render(<Button onClick={fn}>Salvar</Button>);
    const b = screen.getByRole('button', { name: 'Salvar' });
    expect(b).toHaveAttribute('type', 'button');
    expect(b).toHaveClass('ui-btn', 'ui-btn--primary', 'ui-btn--md');
    await userEvent.click(b);
    expect(fn).toHaveBeenCalledOnce();
  });
  it('loading desabilita e marca aria-busy', async () => {
    const fn = vi.fn();
    render(<Button loading onClick={fn}>Salvar</Button>);
    const b = screen.getByRole('button', { name: /Salvar/ });
    expect(b).toBeDisabled();
    expect(b).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(b);
    expect(fn).not.toHaveBeenCalled();
  });
  it('asChild aplica o estilo num link', () => {
    render(<Button asChild variant="secondary"><a href="/x">Ver</a></Button>);
    const a = screen.getByRole('link', { name: 'Ver' });
    expect(a).toHaveClass('ui-btn--secondary');
    expect(a).not.toHaveAttribute('type');
  });
});

describe('Field + Input', () => {
  it('liga rótulo, dica e erro ao campo', async () => {
    render(
      <Field label="Valor" hint="Em reais" error="Informe um valor" required>
        <Input prefix="R$" inputMode="decimal" />
      </Field>,
    );
    const input = screen.getByLabelText(/Valor/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription('Em reais Informe um valor');
    expect(screen.getByRole('alert')).toHaveTextContent('Informe um valor');
    await expectNoA11yViolations();
  });
  it('fora de Field aceita aria-label e invalid', () => {
    render(<Input aria-label="Busca" invalid />);
    expect(screen.getByRole('textbox', { name: 'Busca' })).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('Select', () => {
  it('abre pelo teclado e escolhe uma opção', async () => {
    const fn = vi.fn();
    render(
      <Field label="Categoria">
        <Select onValueChange={fn} options={[{ value: 'mercado', label: 'Mercado' }, { value: 'casa', label: 'Casa' }]} />
      </Field>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Categoria' });
    expect(trigger).toHaveTextContent('Escolha');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(await screen.findByRole('option', { name: 'Casa' }));
    expect(fn).toHaveBeenCalledWith('casa');
    expect(trigger).toHaveTextContent('Casa');
  });
});

describe('Checkbox e Switch', () => {
  it('Checkbox alterna clicando no texto', async () => {
    const fn = vi.fn();
    render(<Checkbox label="Lembrar" description="Neste aparelho" onCheckedChange={fn} />);
    const cb = screen.getByRole('checkbox', { name: 'Lembrar' });
    expect(cb).toHaveAccessibleDescription('Neste aparelho');
    await userEvent.click(screen.getByText('Lembrar'));
    expect(fn).toHaveBeenCalledWith(true);
    expect(cb).toHaveAttribute('aria-checked', 'true');
  });
  it('Checkbox indeterminado expõe aria-checked="mixed"', () => {
    render(<Checkbox aria-label="Todos" checked="indeterminate" />);
    expect(screen.getByRole('checkbox', { name: 'Todos' })).toHaveAttribute('aria-checked', 'mixed');
  });
  it('Switch alterna com espaço', async () => {
    render(<Switch label="Avisar quando acabar" />);
    const sw = screen.getByRole('switch', { name: 'Avisar quando acabar' });
    sw.focus();
    await userEvent.keyboard(' ');
    expect(sw).toHaveAttribute('aria-checked', 'true');
    await expectNoA11yViolations();
  });
});

describe('Badge', () => {
  it('estado tem ícone além da cor', () => {
    const { container } = render(<Badge tone="success">Em dia</Badge>);
    expect(container.querySelector('.ui-badge--success svg')).not.toBeNull();
  });
  it('neutral não tem ícone e icon={false} tira', () => {
    const { container } = render(<><Badge>Rascunho</Badge><Badge tone="danger" icon={false}>Estourou</Badge></>);
    expect(container.querySelectorAll('svg')).toHaveLength(0);
  });
});
