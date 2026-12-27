import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Accordion, AccordionItem, Alert, Amount, AppHeader, AvatarGroup, BarList, CheckboxGroup, CodeBlock, ColorModeToggle, Countdown, CurrencyInput,
  daysUntil, Disclosure, EditableTable, Field, FileInput, FilterChips, formatCentsInput, formatClock, KeyValueList, NavBar, NumberGrid, parseBRL,
  ProgressBar, RadioGroup, ShareBar, Skeleton, Slider, SourceList, SpeechPlayer, StatusItem, StatusList, Steps, Textarea, TicketCard, ToggleGroup,
  TransactionList, TransactionListItem, useCountdown, Button,
} from '../src';
import { PistaLogo, pistaIcons } from '../src/brands-pista';
import { expectNoA11yViolations } from './axe';

describe('parseBRL / formatCentsInput', () => {
  it.each([
    ['1.234,56', 123456], ['1234,56', 123456], ['1234.56', 123456], ['R$ 12', 1200], ['0,5', 50], ['1.234', 123400], ['12.345.678,9', 1234567890],
    ['-5,50', -550], ['−5', -500], ['', null], ['abc', null], ['1,234,5', null], ['1,234', null], ['1.2.3', null],
  ])('%s → %s', (inp, out) => expect(parseBRL(inp)).toBe(out));
  it('formata centavos sem R$', () => {
    expect(formatCentsInput(123456)).toBe('1.234,56');
    expect(formatCentsInput(-5)).toBe('-0,05');
    expect(formatCentsInput(null)).toBe('');
  });
});

describe('CurrencyInput', () => {
  it('devolve centavos e reformata ao sair', async () => {
    const fn = vi.fn();
    render(<Field label="Valor"><CurrencyInput onValueChange={fn} /></Field>);
    const i = screen.getByLabelText('Valor');
    await userEvent.type(i, '1234.5');
    expect(fn).toHaveBeenLastCalledWith(123450);
    fireEvent.blur(i);
    expect(i).toHaveValue('1.234,50');
    await expectNoA11yViolations();
  });
  it('marca inválido e não chama com lixo; negativo só com allowNegative', async () => {
    const fn = vi.fn();
    render(<CurrencyInput aria-label="Valor" onValueChange={fn} />);
    const i = screen.getByLabelText('Valor');
    await userEvent.type(i, '12,345');
    expect(i).toHaveAttribute('aria-invalid', 'true');
    await userEvent.clear(i);
    await userEvent.type(i, '-3');
    expect(i).toHaveAttribute('aria-invalid', 'true');
    expect(fn).not.toHaveBeenCalledWith(-300);
  });
});

describe('Textarea', () => {
  it('liga ao Field e conta caracteres', async () => {
    render(<Field label="Observação" hint="Opcional"><Textarea maxLength={20} showCount /></Field>);
    const t = screen.getByLabelText('Observação');
    await userEvent.type(t, 'olá');
    expect(screen.getByText('3/20')).toBeInTheDocument();
    expect(t).toHaveAccessibleDescription('Opcional 3/20');
    await expectNoA11yViolations();
  });
});

describe('CheckboxGroup e RadioGroup', () => {
  it('CheckboxGroup é um fieldset com legend e devolve a lista', async () => {
    const fn = vi.fn();
    render(<CheckboxGroup legend="Rendimentos" options={[{ value: 'clt', label: 'Salário' }, { value: 'alug', label: 'Aluguel' }]} onValueChange={fn} />);
    expect(screen.getByRole('group', { name: 'Rendimentos' })).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText('Aluguel'));
    expect(fn).toHaveBeenLastCalledWith(['alug']);
    await expectNoA11yViolations();
  });
  it('RadioGroup card: escolhe pela opção e mostra certa/errada com palavra', async () => {
    const fn = vi.fn();
    render(<RadioGroup variant="card" legend="Questão 1" onValueChange={fn}
      options={[{ value: 'a', label: 'Lei 7.183', prefix: 'A' }, { value: 'b', label: 'Lei 13.475', prefix: 'B', status: 'correct' }, { value: 'c', label: 'RBAC 117', prefix: 'C', status: 'incorrect' }]} />);
    expect(screen.getByRole('radiogroup', { name: 'Questão 1' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: /13\.475/ }));
    expect(fn).toHaveBeenCalledWith('b');
    expect(screen.getByRole('radio', { name: /13\.475/ })).toHaveAccessibleDescription('Certa');
    expect(screen.getByRole('radio', { name: /RBAC/ })).toHaveAccessibleDescription('Errada');
    await expectNoA11yViolations();
  });
});

describe('ToggleGroup / FilterChips', () => {
  it('multiple com "Todas": escolher tira o Todas; Todas limpa', async () => {
    function T() { const [v, set] = useState<string[]>([]); return <><FilterChips aria-label="Matérias" allOption="Todas" value={v} onValueChange={set} options={[{ value: 'rpa', label: 'RPA' }, { value: 'ess', label: 'ESS' }]} /><output>{v.join(',') || 'nada'}</output></>; }
    render(<T />);
    const todas = screen.getByRole('button', { name: 'Todas' });
    expect(todas).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'RPA' }));
    expect(screen.getByText('rpa')).toBeInTheDocument();
    expect(todas).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(todas);
    expect(screen.getByText('nada')).toBeInTheDocument();
    await expectNoA11yViolations();
  });
  it('single sem allOption não deixa desmarcar', async () => {
    const fn = vi.fn();
    render(<ToggleGroup type="single" aria-label="Período" defaultValue="mes" onValueChange={fn} options={[{ value: 'mes', label: 'Mês' }, { value: 'ano', label: 'Ano' }]} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Mês' }));
    expect(fn).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('radio', { name: 'Ano' }));
    expect(fn).toHaveBeenCalledWith('ano');
  });
});

describe('Slider', () => {
  it('tem nome, valor em texto e responde às setas', async () => {
    const fn = vi.fn();
    render(<Slider label="Questões" min={5} max={60} step={5} defaultValue={20} formatValue={(v) => `${v} questões`} onValueChange={fn} />);
    const s = screen.getByRole('slider', { name: 'Questões' });
    expect(s).toHaveAttribute('aria-valuetext', '20 questões');
    s.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(fn).toHaveBeenCalledWith(25);
  });
});

describe('FileInput', () => {
  it('aceita, lista, recusa grande e tira', async () => {
    const fn = vi.fn();
    render(<Field label="Informe de rendimentos"><FileInput accept="application/pdf" multiple maxSize={1000} onFilesChange={fn} /></Field>);
    const input = screen.getByLabelText('Informe de rendimentos') as HTMLInputElement;
    const ok = new File(['x'.repeat(10)], 'informe.pdf', { type: 'application/pdf' });
    const big = new File(['x'.repeat(2000)], 'grande.pdf', { type: 'application/pdf' });
    await userEvent.upload(input, [ok, big]);
    expect(fn).toHaveBeenLastCalledWith([ok]);
    expect(screen.getByRole('alert')).toHaveTextContent('grande.pdf');
    expect(within(screen.getByRole('list', { name: 'Arquivos escolhidos' })).getByText('informe.pdf')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tirar informe.pdf' }));
    expect(fn).toHaveBeenLastCalledWith([]);
    await expectNoA11yViolations();
  });
});

describe('Alert, ProgressBar, StatusList, KeyValueList, Amount', () => {
  it('Alert: warning é role=alert e fecha', async () => {
    const fn = vi.fn();
    render(<Alert tone="warning" title="Prazo" onDismiss={fn} action={<Button size="sm">Ver</Button>}>Entrega até 29/05.</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('Prazo');
    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(fn).toHaveBeenCalledOnce();
    await expectNoA11yViolations();
  });
  it('ProgressBar budget: acima de 100% vira danger com a palavra "passou"', async () => {
    render(<ProgressBar label="Mercado" value={1200} max={1000} tone="budget" valueText="R$ 1.200 de R$ 1.000" />);
    const bar = screen.getByRole('progressbar', { name: 'Mercado' });
    expect(bar).toHaveAttribute('aria-valuenow', '1000');
    expect(bar.getAttribute('aria-valuetext')).toMatch(/passou 20%/);
    expect(bar.closest('.ui-progress')).toHaveAttribute('data-tone', 'danger');
    expect(screen.getByText(/passou 20%/)).toBeInTheDocument();
    await expectNoA11yViolations();
  });
  it('ProgressBar budget fica warning a partir de 85%, goal usa accent, marker aparece', () => {
    const { container } = render(<><ProgressBar aria-label="a" value={90} tone="budget" /><ProgressBar aria-label="b" value={30} tone="goal" marker={70} markerLabel="Corte: 70%" /></>);
    const [a, b] = container.querySelectorAll('.ui-progress');
    expect(a).toHaveAttribute('data-tone', 'warning');
    expect(b).toHaveAttribute('data-tone', 'goal');
    expect(container.querySelector('.ui-progress__marker')).toHaveStyle({ left: '70%' });
  });
  it('StatusList com palavras padrão', async () => {
    render(<StatusList><StatusItem status="ok" title="Informe do banco" /><StatusItem status="attention" title="Recibo médico" /><StatusItem status="missing" title="IPTU" /></StatusList>);
    expect(screen.getByText('Em dia')).toBeInTheDocument();
    expect(screen.getByText('Atenção')).toBeInTheDocument();
    expect(screen.getByText('Falta')).toBeInTheDocument();
    await expectNoA11yViolations();
  });
  it('KeyValueList é um dl', () => {
    const { container } = render(<KeyValueList items={[{ label: 'Restituição', value: 'R$ 1.020,00' }]} />);
    expect(container.querySelector('dl dt')).toHaveTextContent('Restituição');
  });
  it('Amount: sinal tipográfico e cor por direção', () => {
    render(<><Amount cents={-12345} /><Amount value={50} /><Amount cents={-100} neutral /></>);
    expect(screen.getByText('− R$ 123,45')).toHaveClass('ui-amount--out');
    expect(screen.getByText(/\+ R\$\s50,00/)).toHaveClass('ui-amount--in');
    expect(screen.getByText(/− R\$\s1,00/)).not.toHaveClass('ui-amount--out');
  });
});

describe('Skeleton e AvatarGroup', () => {
  it('Skeleton é decorativo', () => {
    const { container } = render(<Skeleton width={80} />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });
  it('AvatarGroup mostra +N e nomeia todos', async () => {
    render(<AvatarGroup names={['Willian G', 'Djessi', 'Ana', 'Bia', 'Caio']} max={3} />);
    expect(screen.getByRole('group')).toHaveAccessibleName('Willian G, Djessi, Ana, Bia, Caio');
    expect(screen.getByRole('img', { name: 'mais 2: Bia, Caio' })).toHaveTextContent('+2');
    expect(screen.getByRole('img', { name: 'Willian G' })).toHaveTextContent('WG');
    await expectNoA11yViolations();
  });
});

describe('AppHeader + NavBar', () => {
  it('marca a tela atual com aria-current e aceita linkAs', async () => {
    const Link = ({ href, ...p }: any) => <a href={href} data-router="sim" {...p} />;
    render(<AppHeader logo={<PistaLogo />} nav={<NavBar linkAs={Link} current="/simulado" items={[{ href: '/', label: 'Início', icon: <pistaIcons.home /> }, { href: '/simulado', label: 'Simulado', badge: 2 }]} />} />);
    const cur = screen.getByRole('link', { name: /Simulado/ });
    expect(cur).toHaveAttribute('aria-current', 'page');
    expect(cur).toHaveAttribute('data-router', 'sim');
    expect(screen.getByRole('link', { name: 'Início' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Pista' })).toBeInTheDocument();
    await expectNoA11yViolations();
  });
});

describe('Disclosure / Accordion / TransactionListItem', () => {
  it('Disclosure abre e fecha', async () => {
    render(<Disclosure title="Dependentes" summary="2">conteúdo</Disclosure>);
    const b = screen.getByRole('button', { name: /Dependentes/ });
    expect(b).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(b);
    expect(b).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('conteúdo')).toBeVisible();
    await expectNoA11yViolations();
  });
  it('Accordion single collapsible', async () => {
    render(<Accordion type="single" collapsible><AccordionItem value="a" title="Rendimentos">A</AccordionItem><AccordionItem value="b" title="Bens">B</AccordionItem></Accordion>);
    await userEvent.click(screen.getByRole('button', { name: 'Bens' }));
    expect(screen.getByText('B')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Bens' })).toBeInTheDocument();
    await expectNoA11yViolations();
  });
  it('TransactionListItem com detalhes vira botão', async () => {
    render(<TransactionList><TransactionListItem title="Mercado" subtitle="12/12" cents={-8990}>Pago no débito</TransactionListItem><TransactionListItem title="Salário" cents={500000} /></TransactionList>);
    const b = screen.getByRole('button', { name: /Mercado/ });
    await userEvent.click(b);
    expect(screen.getByText('Pago no débito')).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    await expectNoA11yViolations();
  });
});

describe('CodeBlock', () => {
  it('copia e anuncia', async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: write }, configurable: true });
    render(<CodeBlock title="Terminal" code="pnpm add @williange/ui" />);
    fireEvent.click(screen.getByRole('button', { name: /Copiar/ }));
    await screen.findAllByText('Copiado');
    expect(write).toHaveBeenCalledWith('pnpm add @williange/ui');
    await expectNoA11yViolations();
  });
});

describe('Steps, NumberGrid, SourceList', () => {
  it('Steps marca a etapa atual', () => {
    render(<Steps current={1} items={[{ title: 'Dados' }, { title: 'Rendimentos' }, { title: 'Revisão' }]} />);
    expect(screen.getByText('Rendimentos').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('(feita)')).toBeInTheDocument();
  });
  it('NumberGrid nomeia cada item com estado e chama onSelect', async () => {
    const fn = vi.fn();
    render(<NumberGrid aria-label="Mapa das questões" noun="Questão" current={0} onSelect={fn} items={[{ status: 'answered' }, { status: 'flagged' }, { status: 'empty' }]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Questão 2, marcada pra revisar' }));
    expect(fn).toHaveBeenCalledWith(1);
    expect(screen.getByRole('button', { name: 'Questão 1, respondida' })).toHaveAttribute('aria-current', 'true');
    await expectNoA11yViolations();
  });
  it('SourceList avisa nova aba e mostra data dd/mm/aaaa', async () => {
    render(<SourceList items={[{ title: 'Lei 13.475/2017', href: 'https://www.planalto.gov.br', publisher: 'Planalto', date: '2026-11-03' }]} />);
    expect(screen.getByRole('link', { name: /abre em nova aba/ })).toHaveAttribute('target', '_blank');
    expect(screen.getByText('03/11/2026')).toHaveAttribute('dateTime', '2026-11-03');
    await expectNoA11yViolations();
  });
});

describe('ShareBar, BarList', () => {
  it('ShareBar lista partes com porcentagem', async () => {
    render(<ShareBar label="Para onde foi o dinheiro" items={[{ name: 'Casa', value: 300 }, { name: 'Mercado', value: 100 }]} />);
    expect(screen.getByText('75%')).toBeInTheDocument();
    await expectNoA11yViolations();
  });
  it('BarList com corte avisa abaixo/atinge', () => {
    render(<BarList title="Acerto por matéria" target={{ value: 70, label: 'corte de 70%' }} format={(v) => `${v}%`} max={100} toneByTarget items={[{ label: 'RPA', value: 80 }, { label: 'ESS', value: 65 }]} />);
    expect(screen.getByText(', atinge corte de 70%')).toBeInTheDocument();
    expect(screen.getByText(', abaixo de corte de 70%')).toBeInTheDocument();
  });
});

describe('EditableTable', () => {
  type R = { id: string; fonte: string; valor: number | null };
  function T() {
    const [rows, set] = useState<R[]>([{ id: '1', fonte: 'Empresa X', valor: 10000 }]);
    let n = 1;
    return <EditableTable<R> caption="Rendimentos" rows={rows} onRowsChange={set} newRow={() => ({ id: String(++n + Math.random()), fonte: '', valor: null })}
      columns={[{ key: 'fonte', header: 'Fonte' }, { key: 'valor', header: 'Valor', type: 'currency' }]} footer={{ valor: String(rows.reduce((s, r) => s + (r.valor ?? 0), 0)) }} />;
  }
  it('edita, adiciona e remove linhas com nomes por linha', async () => {
    render(<T />);
    expect(screen.getByLabelText('Valor, linha 1')).toHaveValue('100,00');
    await userEvent.click(screen.getByRole('button', { name: /Adicionar linha/ }));
    await userEvent.type(screen.getByLabelText('Fonte, linha 2'), 'Aluguel');
    await userEvent.type(screen.getByLabelText('Valor, linha 2'), '50');
    expect(screen.getByText('15000')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remover linha 1' }));
    expect(screen.getByLabelText('Fonte, linha 1')).toHaveValue('Aluguel');
    await expectNoA11yViolations();
  });
});

describe('TicketCard, Countdown, useCountdown', () => {
  it('TicketCard é um article com o título', async () => {
    render(<TicketCard eyebrow="Cartão de embarque" tag="Banca" from="EST" to="CMS" title="Faltam 42 dias" stub="Pista" />);
    expect(screen.getByRole('article')).toHaveTextContent('Faltam 42 dias');
    await expectNoA11yViolations();
  });
  it('formatClock e daysUntil', () => {
    expect(formatClock(65)).toBe('01:05');
    expect(formatClock(3725)).toBe('1:02:05');
    expect(daysUntil('2027-02-07', new Date(2026, 11, 27))).toBe(42);
  });
  it('useCountdown conta, pausa e chama onEnd uma vez', () => {
    vi.useFakeTimers();
    try {
    const end = vi.fn();
    function C() { const c = useCountdown(3, { onEnd: end }); return <><Countdown remaining={c.remaining} label="Tempo" warnAt={2} /><button onClick={c.start}>ir</button></>; }
    render(<C />);
    expect(screen.getByRole('timer')).toHaveTextContent('00:03');
    fireEvent.click(screen.getByText('ir'));
    act(() => { vi.advanceTimersByTime(1100); });
    expect(screen.getByRole('timer')).toHaveTextContent('00:02');
    expect(screen.getByText('Faltam 1 minutos')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.getByRole('timer')).toHaveTextContent('00:00');
    expect(end).toHaveBeenCalledOnce();
    expect(screen.getByText('Tempo esgotado')).toBeInTheDocument();
    } finally { vi.useRealTimers(); }
  });
});

describe('SpeechPlayer', () => {
  it('sem suporte, avisa', () => {
    render(<SpeechPlayer text="Fasten your seatbelt" />);
    expect(screen.getByText('Este navegador não lê em voz alta.')).toBeInTheDocument();
  });
  it('com suporte, fala no idioma pedido e para', async () => {
    const speak = vi.fn(); const cancel = vi.fn();
    (window as any).speechSynthesis = { speak, cancel, getVoices: () => [] };
    (globalThis as any).SpeechSynthesisUtterance = class { text: string; lang = ''; rate = 1; voice: unknown; onend?: () => void; onerror?: () => void; constructor(t: string) { this.text = t; } };
    render(<SpeechPlayer text="Fasten your seatbelt" />);
    await userEvent.click(screen.getByRole('button', { name: 'Devagar' }));
    expect(speak.mock.calls[0][0]).toMatchObject({ text: 'Fasten your seatbelt', lang: 'en-US', rate: 0.7 });
    await userEvent.click(screen.getByRole('button', { name: 'Parar' }));
    expect(cancel).toHaveBeenCalled();
    delete (window as any).speechSynthesis;
  });
});

describe('ColorModeToggle', () => {
  it('grava e aplica data-theme; auto tira', async () => {
    render(<ColorModeToggle />);
    await userEvent.click(screen.getByRole('radio', { name: 'Escuro' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('ds-color-mode')).toBe('dark');
    await userEvent.click(screen.getByRole('radio', { name: 'Auto' }));
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem('ds-color-mode')).toBeNull();
    await expectNoA11yViolations();
  });
});

describe('Button inverse', () => {
  it('tem as duas variantes novas', () => {
    render(<><Button variant="inverse">A</Button><Button variant="inverse-outline">B</Button></>);
    expect(screen.getByRole('button', { name: 'A' })).toHaveClass('ui-btn--inverse');
    expect(screen.getByRole('button', { name: 'B' })).toHaveClass('ui-btn--inverse-outline');
  });
});
