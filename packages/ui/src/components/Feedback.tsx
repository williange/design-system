import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { formatBRL, formatPercent } from '../lib/format';
import { AlertIcon, CheckIcon, InfoIcon, XIcon } from '../lib/icons';

/* ---------------------------------------------------------------- Alert */

export type AlertTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';
export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone;
  title?: ReactNode;
  /** Ícone à esquerda. `false` tira; padrão: o do tom. */
  icon?: ReactNode | false;
  /** Botão ou link de ação, à direita (embaixo no celular). */
  action?: ReactNode;
  /** Mostra o X. Sem ele, o aviso fica até a tela mudar. */
  onDismiss?: () => void;
  /** `inline` (caixa no conteúdo) ou `banner` (faixa de borda a borda, ex.: topo da tela). */
  variant?: 'inline' | 'banner';
  /** Fica preso no topo ao rolar (faixa fixa). */
  sticky?: boolean;
}

const ALERT_ICON: Record<AlertTone, ReactNode> = { info: <InfoIcon />, success: <CheckIcon />, warning: <AlertIcon />, danger: <AlertIcon />, neutral: <InfoIcon /> };

/** Aviso fixo na página (não some sozinho, ao contrário do Toast). `warning`/`danger` usam role="alert". */
export function Alert({ tone = 'info', title, icon, action, onDismiss, variant = 'inline', sticky, className, children, role, ...p }: AlertProps) {
  const ic = icon === false ? null : (icon ?? ALERT_ICON[tone]);
  return (
    <div
      role={role ?? (tone === 'danger' || tone === 'warning' ? 'alert' : 'status')}
      className={cn('ui-alert', `ui-alert--${tone}`, `ui-alert--${variant}`, sticky && 'ui-alert--sticky', className)}
      {...p}
    >
      {ic && <span className="ui-alert__icon" aria-hidden="true">{ic}</span>}
      <div className="ui-alert__body">
        {title && <p className="ui-alert__title">{title}</p>}
        {children && <div className="ui-alert__text">{children}</div>}
      </div>
      {action && <div className="ui-alert__action">{action}</div>}
      {onDismiss && (
        <button type="button" className="ui-icon-btn ui-alert__close" onClick={onDismiss} aria-label="Fechar aviso"><XIcon /></button>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- ProgressBar */

export type ProgressTone = 'brand' | 'goal' | 'budget' | 'success' | 'warning' | 'danger' | 'neutral';
export interface ProgressBarProps {
  value: number;
  max?: number;
  /** Rótulo visível (e nome acessível). Sem ele, passe aria-label. */
  label?: ReactNode;
  'aria-label'?: string;
  /**
   * `brand` (padrão) · `goal` (meta, cor de destaque/roxo no Somar) · `success`/`warning`/`danger` fixos ·
   * `budget` (orçamento: fica `warning` a partir de 85% e `danger` acima de 100%, com a palavra "passou").
   */
  tone?: ProgressTone;
  /** Texto do valor à direita do rótulo. `true` = porcentagem; ou passe o texto (ex.: "R$ 800 de R$ 1.000"). */
  valueText?: ReactNode | true;
  /** Marca uma linha de referência (ex.: nota de corte 70). Mesma escala de value/max. */
  marker?: number;
  markerLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Linha de apoio embaixo. */
  hint?: ReactNode;
  className?: string;
}

/** Barra de progresso (orçamento, meta, matéria). Passar do máximo é mostrado com cor E palavra. */
export function ProgressBar({ value, max = 100, label, tone = 'brand', valueText, marker, markerLabel, size = 'md', hint, className, ...p }: ProgressBarProps) {
  const ratio = max > 0 ? value / max : 0;
  const pct = Math.max(0, Math.min(1, ratio)) * 100;
  const over = ratio > 1;
  const resolved = tone === 'budget' ? (over ? 'danger' : ratio >= 0.85 ? 'warning' : 'success') : tone;
  const pctText = formatPercent(ratio).replace('+', '');
  const shown = valueText === true ? pctText : valueText;
  const overText = over ? `passou ${formatPercent(ratio - 1).replace('+', '')}` : undefined;
  const vt = [typeof shown === 'string' ? shown : pctText, overText].filter(Boolean).join(', ');
  return (
    <div className={cn('ui-progress', `ui-progress--${size}`, className)} data-tone={resolved} data-over={over || undefined}>
      {(label || shown || over) && (
        <div className="ui-progress__top">
          {label && <span className="ui-progress__label">{label}</span>}
          <span className="ui-progress__value">
            {shown}
            {over && <span className="ui-progress__over"> <AlertIcon aria-hidden="true" /> {overText}</span>}
          </span>
        </div>
      )}
      <div
        className="ui-progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(Math.max(value, 0), max)}
        aria-valuetext={vt}
        aria-label={p['aria-label'] ?? (typeof label === 'string' ? label : undefined)}
      >
        <span className="ui-progress__fill" style={{ width: `${pct}%` }} />
        {marker != null && max > 0 && (
          <span className="ui-progress__marker" style={{ left: `${Math.min(100, (marker / max) * 100)}%` }} title={markerLabel} />
        )}
      </div>
      {(hint || markerLabel) && <div className="ui-progress__hint">{hint ?? markerLabel}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- StatusList (checklist) */

export type ItemStatus = 'ok' | 'attention' | 'missing' | 'info';
const STATUS: Record<ItemStatus, { label: string; tone: string; icon: ReactNode }> = {
  ok: { label: 'Em dia', tone: 'success', icon: <CheckIcon /> },
  attention: { label: 'Atenção', tone: 'warning', icon: <AlertIcon /> },
  missing: { label: 'Falta', tone: 'danger', icon: <XIcon /> },
  info: { label: 'Info', tone: 'info', icon: <InfoIcon /> },
};
export interface StatusItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  status: ItemStatus;
  title: ReactNode;
  description?: ReactNode;
  /** Troca a palavra do selo (padrão: Em dia, Atenção, Falta, Info). */
  statusLabel?: ReactNode;
  /** Botão/link à direita (ex.: "Enviar"). */
  action?: ReactNode;
}

/** Lista de itens com estado (checklist de documentos, matérias). Use <StatusItem> dentro. */
export function StatusList({ className, ...p }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn('ui-status-list', className)} {...p} />;
}
export function StatusItem({ status, title, description, statusLabel, action, className, ...p }: StatusItemProps) {
  const s = STATUS[status];
  return (
    <li className={cn('ui-status-item', className)} data-status={status} {...p}>
      <span className={cn('ui-status-item__dot', `ui-status-item__dot--${s.tone}`)} aria-hidden="true">{s.icon}</span>
      <div className="ui-status-item__text">
        <span className="ui-status-item__title">{title}</span>
        {description && <span className="ui-status-item__desc">{description}</span>}
      </div>
      <span className={cn('ui-badge', `ui-badge--${s.tone}`, 'ui-status-item__badge')}>{statusLabel ?? s.label}</span>
      {action && <div className="ui-status-item__action">{action}</div>}
    </li>
  );
}

/* ---------------------------------------------------------------- KeyValueList */

export interface KeyValueItem { label: ReactNode; value: ReactNode; hint?: ReactNode }
export interface KeyValueListProps extends HTMLAttributes<HTMLDListElement> {
  items: KeyValueItem[];
  /** `rows` (rótulo à esquerda, valor à direita) ou `grid` (blocos em colunas). */
  layout?: 'rows' | 'grid';
  /** Valores em algarismos tabulares, alinhados à direita (dinheiro). */
  numeric?: boolean;
}
/** Lista de rótulo e valor (<dl>): resumo de declaração, dados da prova, detalhes de um lançamento. */
export function KeyValueList({ items, layout = 'rows', numeric, className, ...p }: KeyValueListProps) {
  return (
    <dl className={cn('ui-kv', `ui-kv--${layout}`, numeric && 'ui-kv--num', className)} {...p}>
      {items.map((it, i) => (
        <div className="ui-kv__row" key={i}>
          <dt className="ui-kv__label">{it.label}</dt>
          <dd className="ui-kv__value">{it.value}{it.hint && <span className="ui-kv__hint">{it.hint}</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------------------------------------------------------------- Amount */

export interface AmountProps extends HTMLAttributes<HTMLSpanElement> {
  /** Valor em centavos (inteiro). Use este ou `value`. */
  cents?: number;
  /** Valor em reais. */
  value?: number;
  /** Sem cor de entrada/saída (ex.: saldo, total). O sinal continua. */
  neutral?: boolean;
  /** Mostra + e − (padrão true). */
  signed?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** Formatação; padrão BRL pt-BR. */
  format?: (v: number) => string;
}
/** Valor em dinheiro com sinal tipográfico (+ / −) e cor de entrada/saída. Nunca só cor: o sinal fica. */
export function Amount({ cents, value, neutral, signed = true, size = 'md', format = formatBRL, className, ...p }: AmountProps) {
  const v = cents != null ? cents / 100 : (value ?? 0);
  const dir = v > 0 ? 'in' : v < 0 ? 'out' : 'zero';
  const text = (signed && v > 0 ? '+ ' : v < 0 ? '− ' : '') + format(Math.abs(v));
  return <span className={cn('ui-amount', `ui-amount--${size}`, !neutral && `ui-amount--${dir}`, className)} data-dir={dir} {...p}>{text}</span>;
}

/* ---------------------------------------------------------------- Skeleton */

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  width?: number | string;
  height?: number | string;
  /** Círculo (avatar). */
  circle?: boolean;
  /** Linhas de texto (cada uma com largura um pouco diferente). */
  lines?: number;
}
/** Bloco de carregamento. Marque o contêiner com aria-busy; o skeleton é decorativo. */
export function Skeleton({ width, height, circle, lines, className, style, ...p }: SkeletonProps) {
  if (lines && lines > 1) {
    return (
      <span className={cn('ui-skeleton-lines', className)} aria-hidden="true" {...p}>
        {Array.from({ length: lines }, (_, i) => <span key={i} className="ui-skeleton" style={{ height: height ?? '0.9em', width: i === lines - 1 ? '60%' : `${100 - (i % 3) * 8}%` }} />)}
      </span>
    );
  }
  return <span aria-hidden="true" className={cn('ui-skeleton', circle && 'ui-skeleton--circle', className)} style={{ width, height: height ?? (circle ? width : '1em'), ...style }} {...p} />;
}

/* ---------------------------------------------------------------- Avatar / AvatarGroup */

const AVATAR_TONES = ['brand', 'info', 'success', 'neutral'] as const;
const initials = (name: string) => name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?';
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> { name: string; size?: 'sm' | 'md' | 'lg' }
/** Iniciais num círculo; a cor sai do nome (sempre a mesma pra mesma pessoa). */
export function Avatar({ name, size = 'md', className, ...p }: AvatarProps) {
  const tone = AVATAR_TONES[hash(name) % AVATAR_TONES.length];
  return <span role="img" aria-label={name} title={name} className={cn('ui-avatar', `ui-avatar--${size}`, `ui-avatar--${tone}`, className)} {...p}><span aria-hidden="true">{initials(name)}</span></span>;
}
export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> { names: string[]; max?: number; size?: 'sm' | 'md' | 'lg' }
/** Pessoas de um item (ex.: quem pagou). Mostra até `max` e "+N" com os outros nomes no rótulo. */
export function AvatarGroup({ names, max = 4, size = 'md', className, ...p }: AvatarGroupProps) {
  const shown = names.slice(0, max);
  const rest = names.slice(max);
  return (
    <div role="group" aria-label={p['aria-label'] ?? names.join(', ')} className={cn('ui-avatar-group', className)} {...p}>
      {shown.map((n, i) => <Avatar key={n + i} name={n} size={size} />)}
      {rest.length > 0 && <span role="img" aria-label={`mais ${rest.length}: ${rest.join(', ')}`} className={cn('ui-avatar', `ui-avatar--${size}`, 'ui-avatar--more')}><span aria-hidden="true">+{rest.length}</span></span>}
    </div>
  );
}
