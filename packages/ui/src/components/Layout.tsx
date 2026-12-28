import * as AC from '@radix-ui/react-accordion';
import * as CO from '@radix-ui/react-collapsible';
import { forwardRef, useId, useState, type ComponentPropsWithoutRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { CheckIcon, ChevronDownIcon, CopyIcon } from '../lib/icons';
import { Amount } from './Feedback';
import { useScrollEdges } from '../lib/responsive';

/* ---------------------------------------------------------------- AppHeader / NavBar */

export interface NavItem {
  href: string;
  label: ReactNode;
  icon?: ReactNode;
  /** Número ou selo ao lado (ex.: pendências). */
  badge?: ReactNode;
}
export interface NavBarProps {
  items: NavItem[];
  /** href da tela atual. Também aceita uma função (ex.: rota começa com). */
  current?: string | ((item: NavItem) => boolean);
  /** Componente de link do app (ex.: Link do Next.js). Padrão: <a>. Recebe href, className e aria-current. */
  linkAs?: ElementType;
  /** `tabs` (sublinhado), `pills` (pílula) ou `bottom` (barra fixa embaixo, ícone sobre o texto, pra celular). */
  variant?: 'tabs' | 'pills' | 'bottom';
  /** Nome da navegação pra leitor de tela. */
  label?: string;
  className?: string;
}
/** Navegação principal entre telas. A atual leva aria-current="page" (e não só cor). */
export function NavBar({ items, current, linkAs: L = 'a', variant = 'tabs', label = 'Principal', className }: NavBarProps) {
  const isCur = (it: NavItem) => (typeof current === 'function' ? current(it) : current === it.href);
  const list = useScrollEdges<HTMLUListElement>();
  return (
    <nav aria-label={label} className={cn('ui-nav', `ui-nav--${variant}`, className)}>
      <ul className={cn('ui-nav__list', variant !== 'bottom' && 'ui-scroll-x')} ref={list}>
        {items.map((it) => {
          const on = isCur(it);
          return (
            <li key={it.href}>
              <L href={it.href} className="ui-nav__link" aria-current={on ? 'page' : undefined} data-active={on || undefined}>
                {it.icon && <span className="ui-nav__icon" aria-hidden="true">{it.icon}</span>}
                <span className="ui-nav__label">{it.label}</span>
                {it.badge != null && <span className="ui-nav__badge">{it.badge}</span>}
              </L>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export interface AppHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Marca à esquerda (logo, nome). Pode ser um link pra início. */
  logo: ReactNode;
  /** Navegação (normalmente <NavBar variant="tabs" />). Desce pra segunda linha no celular. */
  nav?: ReactNode;
  /** Ações à direita (troca de tema, avatar, botão). */
  actions?: ReactNode;
  /** Preso no topo ao rolar. */
  sticky?: boolean;
  /** `overlay`: transparente por cima de uma abertura com foto (Hero), texto claro. Barra de navegação de site. */
  variant?: 'solid' | 'overlay';
  /** Largura máxima do conteúdo, igual à do <Container> da página: `content` (padrão, 1200px; 1440 a partir de 1920), `wide`, `narrow` ou `full`. */
  width?: 'narrow' | 'content' | 'wide' | 'full';
}
/** Cabeçalho do app: marca, navegação e ações. Em telas estreitas a navegação rola na horizontal. */
export function AppHeader({ logo, nav, actions, sticky = true, variant = 'solid', width, className, ...p }: AppHeaderProps) {
  return (
    <header className={cn('ui-header', sticky && variant === 'solid' && 'ui-header--sticky', variant === 'overlay' && 'ui-header--overlay', className)} data-width={width} {...p}>
      <div className="ui-header__row">
        <div className="ui-header__logo">{logo}</div>
        {nav && <div className="ui-header__nav">{nav}</div>}
        {actions && <div className="ui-header__actions">{actions}</div>}
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------- Disclosure / Accordion */

export interface DisclosureProps extends Omit<CO.CollapsibleProps, 'title'> {
  title: ReactNode;
  /** Texto curto ao lado do título, visível fechado (ex.: "3 itens", um valor). */
  summary?: ReactNode;
  /** `card` (caixa com borda) ou `plain` (só a linha). */
  variant?: 'card' | 'plain';
  className?: string;
  children: ReactNode;
}
/** Seção que abre e fecha (um bloco só). Pra várias seções em sequência, use Accordion. */
export function Disclosure({ title, summary, variant = 'card', className, children, ...p }: DisclosureProps) {
  return (
    <CO.Root className={cn('ui-disclosure', `ui-disclosure--${variant}`, className)} {...p}>
      <CO.Trigger className="ui-disclosure__trigger">
        <span className="ui-disclosure__title">{title}</span>
        {summary && <span className="ui-disclosure__summary">{summary}</span>}
        <ChevronDownIcon className="ui-disclosure__chev" aria-hidden="true" />
      </CO.Trigger>
      <CO.Content className="ui-disclosure__content">{children}</CO.Content>
    </CO.Root>
  );
}

export const Accordion = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof AC.Root>>(function Accordion({ className, ...p }, ref) {
  return <AC.Root ref={ref} className={cn('ui-accordion', className)} {...(p as any)} />;
});
export interface AccordionItemProps extends Omit<ComponentPropsWithoutRef<typeof AC.Item>, 'title'> {
  title: ReactNode;
  summary?: ReactNode;
  /** Nível do título (padrão 3). Use o que segue a hierarquia da página. */
  level?: 2 | 3 | 4 | 5;
}
/** Item de Accordion: cabeçalho (h3 com botão) e conteúdo. */
export function AccordionItem({ title, summary, level = 3, className, children, ...p }: AccordionItemProps) {
  const H = `h${level}` as 'h3';
  return (
    <AC.Item className={cn('ui-accordion__item', className)} {...p}>
      <AC.Header className="ui-accordion__header" asChild>
        <H>
        <AC.Trigger className="ui-disclosure__trigger">
          <span className="ui-disclosure__title">{title}</span>
          {summary && <span className="ui-disclosure__summary">{summary}</span>}
          <ChevronDownIcon className="ui-disclosure__chev" aria-hidden="true" />
        </AC.Trigger>
        </H>
      </AC.Header>
      <AC.Content className="ui-disclosure__content">{children}</AC.Content>
    </AC.Item>
  );
}

/* ---------------------------------------------------------------- TransactionList / TransactionListItem */

export interface TransactionListItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  icon?: ReactNode;
  title: ReactNode;
  /** Linha de apoio (data, categoria, conta). */
  subtitle?: ReactNode;
  /** Selos (Badge) embaixo do título. */
  badges?: ReactNode;
  /** Valor em centavos (com sinal). Ou passe `amount` pronto. */
  cents?: number;
  amount?: ReactNode;
  /** Sem cor de entrada/saída no valor. */
  neutral?: boolean;
  /** Fundo de destaque (ex.: item novo, recorrente atrasado). */
  highlight?: boolean;
  /** Conteúdo da área que abre (detalhes, ações). Com ele, a linha vira um botão que abre e fecha. */
  children?: ReactNode;
  defaultOpen?: boolean;
}
/** Lista de lançamentos pro celular (a TransactionTable fica pra telas largas). */
export function TransactionList({ className, ...p }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn('ui-txlist', className)} {...p} />;
}
export function TransactionListItem({ icon, title, subtitle, badges, cents, amount, neutral, highlight, children, defaultOpen, className, ...p }: TransactionListItemProps) {
  const [open, setOpen] = useState(!!defaultOpen);
  const body = (
    <>
      {icon && <span className="ui-txlist__icon" aria-hidden="true">{icon}</span>}
      <span className="ui-txlist__main">
        <span className="ui-txlist__title">{title}</span>
        {subtitle && <span className="ui-txlist__sub">{subtitle}</span>}
        {badges && <span className="ui-txlist__badges">{badges}</span>}
      </span>
      <span className="ui-txlist__amount">{amount ?? (cents != null ? <Amount cents={cents} neutral={neutral} /> : null)}</span>
    </>
  );
  return (
    <li className={cn('ui-txlist__item', highlight && 'ui-txlist__item--highlight', className)} data-open={open || undefined} {...p}>
      {children ? (
        <CO.Root open={open} onOpenChange={setOpen}>
          <CO.Trigger className="ui-txlist__row ui-txlist__row--button">
            {body}
            <ChevronDownIcon className="ui-disclosure__chev" aria-hidden="true" />
          </CO.Trigger>
          <CO.Content className="ui-txlist__details">{children}</CO.Content>
        </CO.Root>
      ) : <div className="ui-txlist__row">{body}</div>}
    </li>
  );
}

/* ---------------------------------------------------------------- CodeBlock */

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  code: string;
  /** Rótulo em cima (ex.: "Terminal", nome do arquivo). */
  title?: ReactNode;
  /** Só informativo (data-language); sem realce de sintaxe pra manter o pacote pequeno. */
  language?: string;
  /** Esconde o botão de copiar. */
  noCopy?: boolean;
}
/** Bloco de código com botão de copiar (anuncia "Copiado" pro leitor de tela). */
export function CodeBlock({ code, title, language, noCopy, className, ...p }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const id = useId();
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return (
    <div className={cn('ui-code', className)} data-language={language} {...p}>
      {(title || !noCopy) && (
        <div className="ui-code__bar">
          <span className="ui-code__title" id={`${id}-t`}>{title}</span>
          {!noCopy && (
            <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm ui-code__copy" onClick={copy} aria-describedby={title ? `${id}-t` : undefined}>
              {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          )}
        </div>
      )}
      <pre className="ui-code__pre" tabIndex={0} aria-labelledby={title ? `${id}-t` : undefined} aria-label={title ? undefined : 'Código'}><code>{code}</code></pre>
      <span className="ui-sr-only" role="status">{copied ? 'Copiado' : ''}</span>
    </div>
  );
}

/* ---------------------------------------------------------------- Steps */

export interface StepItem { title: ReactNode; description?: ReactNode }
export interface StepsProps extends HTMLAttributes<HTMLOListElement> {
  items: StepItem[];
  /** Índice (0) da etapa atual. As anteriores aparecem como feitas. */
  current: number;
  orientation?: 'vertical' | 'horizontal';
}
/** Etapas numeradas (feita, atual, a fazer). A atual leva aria-current="step". */
export function Steps({ items, current, orientation = 'vertical', className, ...p }: StepsProps) {
  return (
    <ol className={cn('ui-steps', `ui-steps--${orientation}`, className)} {...p}>
      {items.map((s, i) => {
        const st = i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={i} className="ui-steps__item" data-state={st} aria-current={st === 'current' ? 'step' : undefined}>
            <span className="ui-steps__num" aria-hidden="true">{st === 'done' ? <CheckIcon /> : i + 1}</span>
            <span className="ui-steps__text">
              <span className="ui-steps__title">{s.title}{st === 'done' && <span className="ui-sr-only"> (feita)</span>}</span>
              {s.description && <span className="ui-steps__desc">{s.description}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------------------------------------------------------- NumberGrid (mapa de questões) */

export type GridItemStatus = 'empty' | 'answered' | 'flagged' | 'correct' | 'incorrect';
const GRID_WORD: Record<GridItemStatus, string> = { empty: 'sem resposta', answered: 'respondida', flagged: 'marcada pra revisar', correct: 'certa', incorrect: 'errada' };
export interface NumberGridProps {
  items: { status: GridItemStatus; label?: ReactNode }[];
  /** Índice do item aberto agora (aria-current). */
  current?: number;
  onSelect?: (index: number) => void;
  /** Nome de cada item pro leitor de tela: "Questão 3, respondida". */
  noun?: string;
  'aria-label': string;
  /** Mostra a legenda dos estados embaixo. */
  legend?: boolean;
  className?: string;
}
/** Grade numerada pra pular entre itens (ex.: mapa das questões do simulado). Estado com marca e palavra. */
export function NumberGrid({ items, current, onSelect, noun = 'Item', legend = true, className, ...p }: NumberGridProps) {
  const used = [...new Set(items.map((i) => i.status))];
  return (
    <div className={cn('ui-numgrid', className)}>
      <ul className="ui-numgrid__grid" aria-label={p['aria-label']}>
        {items.map((it, i) => (
          <li key={i}>
            <button type="button" className="ui-numgrid__cell" data-status={it.status} aria-current={i === current ? 'true' : undefined}
              aria-label={`${noun} ${i + 1}, ${GRID_WORD[it.status]}`} onClick={() => onSelect?.(i)}>
              {it.label ?? i + 1}
            </button>
          </li>
        ))}
      </ul>
      {legend && (
        <ul className="ui-numgrid__legend" aria-hidden="true">
          {used.map((s) => <li key={s}><span className="ui-numgrid__swatch" data-status={s} />{GRID_WORD[s]}</li>)}
        </ul>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- SourceList */

export interface SourceItem { title: ReactNode; href?: string; publisher?: ReactNode; /** 'AAAA-MM-DD' */ date?: string; note?: ReactNode }
export interface SourceListProps extends HTMLAttributes<HTMLOListElement> {
  items: SourceItem[];
  /** Palavra antes da data (padrão "Atualizado em"). */
  dateLabel?: string;
}
const dmy = (d: string) => d.split('-').reverse().join('/');
/** Lista de fontes com data (lei, edital, página oficial). Links abrem em nova aba, avisando. */
export function SourceList({ items, dateLabel = 'Atualizado em', className, ...p }: SourceListProps) {
  return (
    <ol className={cn('ui-sources', className)} {...p}>
      {items.map((s, i) => (
        <li key={i} className="ui-sources__item">
          {s.href
            ? <a className="ui-sources__title" href={s.href} target="_blank" rel="noreferrer">{s.title}<span className="ui-sr-only"> (abre em nova aba)</span></a>
            : <span className="ui-sources__title">{s.title}</span>}
          <span className="ui-sources__meta">
            {s.publisher}{s.publisher && s.date && ' · '}
            {s.date && <>{dateLabel} <time dateTime={s.date}>{dmy(s.date)}</time></>}
          </span>
          {s.note && <span className="ui-sources__note">{s.note}</span>}
        </li>
      ))}
    </ol>
  );
}
