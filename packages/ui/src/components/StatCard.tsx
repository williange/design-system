import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { formatPercent } from '../lib/format';
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from '../lib/icons';

export interface StatDelta {
  /** Variação como fração: 0.12 = +12%. */
  value: number;
  /** Se subir é bom (receita), ruim (gasto) ou neutro (quantidade). Decide a cor; a seta segue o sinal. */
  upIs?: 'good' | 'bad' | 'neutral';
  /** Texto depois do número, ex.: "vs. novembro". */
  label?: ReactNode;
}
export interface StatCardProps {
  label: ReactNode;
  /** Valor já formatado (use formatBRL etc.). */
  value: ReactNode;
  delta?: StatDelta;
  /** Linha de apoio, ex.: "Meta: R$ 2.000". */
  hint?: ReactNode;
  icon?: ReactNode;
  /** `panel` = cartão de destaque com o degradê do tema. */
  variant?: 'surface' | 'panel';
  loading?: boolean;
  className?: string;
}

/** Card de número: rótulo, valor grande em algarismos tabulares e variação com seta + palavra (nunca só cor). */
export function StatCard({ label, value, delta, hint, icon, variant = 'surface', loading, className }: StatCardProps) {
  const dir = !delta || delta.value === 0 ? 'flat' : delta.value > 0 ? 'up' : 'down';
  const upIs = delta?.upIs ?? 'good';
  const tone = dir === 'flat' || upIs === 'neutral' ? 'neutral' : (dir === 'up') === (upIs === 'good') ? 'success' : 'danger';
  const Arrow = dir === 'up' ? ArrowUpIcon : dir === 'down' ? ArrowDownIcon : MinusIcon;
  const word = dir === 'up' ? 'subiu' : dir === 'down' ? 'caiu' : 'estável';
  return (
    <div className={cn('ui-stat', `ui-stat--${variant}`, className)} aria-busy={loading || undefined}>
      <div className="ui-stat__top">
        <span className="ui-stat__label">{label}</span>
        {icon && <span className="ui-stat__icon" aria-hidden="true">{icon}</span>}
      </div>
      {loading ? <span className="ui-skeleton ui-stat__skeleton" aria-label="Carregando" role="status" /> : <div className="ui-stat__value">{value}</div>}
      {delta && !loading && (
        <div className={cn('ui-stat__delta', `ui-stat__delta--${tone}`)} data-tone={tone}>
          <Arrow />
          <span>
            <span className="ui-sr-only">{word} </span>
            {formatPercent(delta.value)}
          </span>
          {delta.label && <span className="ui-stat__delta-label">{delta.label}</span>}
        </div>
      )}
      {hint && <div className="ui-stat__hint">{hint}</div>}
    </div>
  );
}
