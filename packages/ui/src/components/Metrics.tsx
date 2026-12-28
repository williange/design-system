import { useId, type HTMLAttributes, type Key, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { formatNumber } from '../lib/format';

/* ---------------------------------------------------------------- Gauge */

export type GaugeTone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export interface GaugeBand {
  /** Até este valor (inclusive) a cor é `tone`. */
  upTo: number;
  tone: GaugeTone;
  /** Palavra do estado (ex.: "Confortável"). Mostrada embaixo do número. */
  label?: string;
}
export interface GaugeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  value: number;
  min?: number;
  max?: number;
  /** Nome do que é medido (ex.: "Umidade da sala"). Vira o rótulo acessível. */
  label: string;
  format?: (v: number) => string;
  /** Faixas em ordem crescente. Sem faixas, usa primary. */
  bands?: GaugeBand[];
  /** Marca uma meta no arco. */
  target?: { value: number; label: string };
  /** Tamanho em px (largura). Padrão 180. */
  size?: number;
  /** Texto embaixo (sobrescreve o label da faixa). */
  caption?: ReactNode;
}
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const polar = (cx: number, cy: number, r: number, t: number) => [cx + r * Math.cos(Math.PI * (1 - t)), cy - r * Math.sin(Math.PI * (1 - t))] as const;
const arc = (cx: number, cy: number, r: number, t0: number, t1: number) => {
  const [x0, y0] = polar(cx, cy, r, t0); const [x1, y1] = polar(cx, cy, r, t1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${t1 - t0 > 0.5 ? 1 : 0} 1 ${x1} ${y1}`;
};
/** Medidor em meio arco (temperatura, umidade, disco, nota). role="meter", com o valor em texto. */
export function Gauge({ value, min = 0, max = 100, label, format = formatNumber, bands, target, size = 180, caption, className, ...p }: GaugeProps) {
  const id = useId();
  const t = (clamp(value, min, max) - min) / (max - min || 1);
  const band = bands?.find((b) => value <= b.upTo) ?? bands?.at(-1);
  const tone = band?.tone ?? 'primary';
  const W = 200, cx = 100, cy = 100, r = 84;
  const tt = target ? (clamp(target.value, min, max) - min) / (max - min || 1) : null;
  return (
    <div className={cn('ui-gauge', `ui-gauge--${tone}`, className)} style={{ width: size }} {...p}>
      <div role="meter" aria-valuemin={min} aria-valuemax={max} aria-valuenow={clamp(value, min, max)} aria-valuetext={`${format(value)}${band?.label ? `, ${band.label}` : ''}`} aria-labelledby={`${id}-l`}>
        <svg viewBox={`0 0 ${W} 112`} width="100%" aria-hidden="true">
          <path d={arc(cx, cy, r, 0, 1)} className="ui-gauge__track" />
          {t > 0 && <path d={arc(cx, cy, r, 0, Math.max(t, 0.005))} className="ui-gauge__value" />}
          {tt != null && (() => { const [x0, y0] = polar(cx, cy, r - 14, tt); const [x1, y1] = polar(cx, cy, r + 14, tt); return <line x1={x0} y1={y0} x2={x1} y2={y1} className="ui-gauge__target" />; })()}
        </svg>
        <div className="ui-gauge__readout">
          <span className="ui-gauge__num">{format(value)}</span>
          {(caption ?? band?.label) && <span className="ui-gauge__caption">{caption ?? band?.label}</span>}
        </div>
      </div>
      <div className="ui-gauge__label" id={`${id}-l`}>{label}</div>
      {target && <div className="ui-gauge__meta">{target.label}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- ResponsiveTable */

export interface RTColumn<R> {
  key: string;
  header: ReactNode;
  /** Conteúdo da célula. Padrão: row[key]. */
  render?: (row: R) => ReactNode;
  align?: 'start' | 'end' | 'center';
  /** Coluna que vira o título do cartão no celular (só uma). */
  primary?: boolean;
  /** Esconde no modo lista (ex.: id). */
  hideOnList?: boolean;
  /** Números com algarismos de mesma largura. */
  numeric?: boolean;
}
export interface ResponsiveTableProps<R> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: RTColumn<R>[];
  rows: R[];
  rowKey: (row: R, i: number) => Key;
  /** Título da tabela (caption). Obrigatório pra leitor de tela; use `captionHidden` pra esconder. */
  caption: ReactNode;
  captionHidden?: boolean;
  /** Linhas mais baixas (painel denso). */
  dense?: boolean;
  /** Largura do contêiner abaixo da qual vira lista de cartões. Padrão 560px (classe ui-rtable--at-*). */
  stackAt?: 480 | 560 | 720;
  empty?: ReactNode;
}
/** Tabela densa que vira lista de cartões quando o contêiner fica estreito (container query, sem JS). Continua sendo <table> pro leitor de tela. */
export function ResponsiveTable<R>({ columns, rows, rowKey, caption, captionHidden, dense, stackAt = 560, empty = 'Nada por aqui.', className, ...p }: ResponsiveTableProps<R>) {
  const cell = (c: RTColumn<R>, r: R) => (c.render ? c.render(r) : ((r as Record<string, unknown>)[c.key] as ReactNode));
  return (
    <div className={cn('ui-rtable', `ui-rtable--at-${stackAt}`, dense && 'ui-rtable--dense', className)} {...p}>
      <table className="ui-rtable__table">
        <caption className={cn('ui-rtable__caption', captionHidden && 'ui-sr-only')}>{caption}</caption>
        <thead><tr>{columns.map((c) => <th key={c.key} scope="col" data-align={c.align}>{c.header}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="ui-rtable__empty">{empty}</td></tr>
          ) : rows.map((r, i) => (
            <tr key={rowKey(r, i)}>
              {columns.map((c) => {
                const content = cell(c, r);
                const hdr = typeof c.header === 'string' ? c.header : c.key;
                return c.primary ? (
                  <th key={c.key} scope="row" className="ui-rtable__primary" data-align={c.align}>{content}</th>
                ) : (
                  <td key={c.key} data-label={hdr} data-align={c.align} data-numeric={c.numeric || undefined} data-hide-list={c.hideOnList || undefined}><div className="ui-rtable__value">{content}</div></td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
