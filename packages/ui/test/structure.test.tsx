import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  Button, Card, CardContent, CardHeader, CardTitle, Dialog, DialogContent, DialogTrigger, Tabs, TabsContent, TabsList, TabsTrigger,
  ToastProvider, Tooltip, TooltipProvider, useToast,
} from '../src';
import { expectNoA11yViolations } from './axe';

describe('Card', () => {
  it('título vira heading', () => {
    render(<Card><CardHeader><CardTitle>Resumo</CardTitle></CardHeader><CardContent>x</CardContent></Card>);
    expect(screen.getByRole('heading', { level: 3, name: 'Resumo' })).toBeInTheDocument();
  });
});

describe('Dialog', () => {
  it('abre com nome acessível, Esc fecha e o foco volta pro gatilho', async () => {
    render(
      <Dialog>
        <DialogTrigger asChild><Button>Apagar</Button></DialogTrigger>
        <DialogContent title="Apagar lançamento?" description="Não dá pra desfazer." footer={<Button variant="danger">Apagar</Button>} />
      </Dialog>,
    );
    const trigger = screen.getByRole('button', { name: 'Apagar' });
    await userEvent.click(trigger);
    const dlg = screen.getByRole('dialog', { name: 'Apagar lançamento?' });
    expect(dlg).toHaveAccessibleDescription('Não dá pra desfazer.');
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
    await expectNoA11yViolations(dlg);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });
});

describe('Tabs', () => {
  it('setas mudam de aba', async () => {
    render(
      <Tabs defaultValue="mes">
        <TabsList aria-label="Período"><TabsTrigger value="mes">Mês</TabsTrigger><TabsTrigger value="ano">Ano</TabsTrigger></TabsList>
        <TabsContent value="mes">Dezembro</TabsContent><TabsContent value="ano">2026</TabsContent>
      </Tabs>,
    );
    screen.getByRole('tab', { name: 'Mês' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Ano' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('2026');
    await expectNoA11yViolations();
  });
});

function Disparo() {
  const { toast } = useToast();
  return <Button onClick={() => toast({ title: 'Lançamento salvo', tone: 'success', action: { label: 'Desfazer', altText: 'Desfazer o lançamento', onClick: () => {} } })}>Salvar</Button>;
}
describe('Toast', () => {
  it('useToast mostra o aviso com ação', async () => {
    render(<ToastProvider><Disparo /></ToastProvider>);
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findAllByText('Lançamento salvo')).not.toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Desfazer' })).toBeInTheDocument();
  });
  it('useToast fora do provider explica o erro', () => {
    const err = console.error; console.error = () => {};
    expect(() => render(<Disparo />)).toThrow(/ToastProvider/);
    console.error = err;
  });
});

describe('Tooltip', () => {
  it('aparece ao focar', async () => {
    render(<TooltipProvider><Tooltip content="Valor sem impostos" delayDuration={0}><Button>?</Button></Tooltip></TooltipProvider>);
    await act(async () => { screen.getByRole('button', { name: '?' }).focus(); });
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Valor sem impostos');
  });
});
