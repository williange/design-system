import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { formatDay, formatSignedBRL } from '../lib/format';
import { Badge, type BadgeTone } from './Badge';
import { EmptyState } from './EmptyState';

export interface Transaction {
  id: string;
  /** 'AAAA-MM-DD' */
  date: string;
  description: ReactNode;
  category?: ReactNode;
  /** Positivo = entrada, negativo = saída. */
  amount: number;
  /** Selo opcional (ex.: "A confirmar"). */
  status?: { label: ReactNode; tone: BadgeTone };
}
export interface TransactionTableProps {
  rows: Transaction[];
  /** Legenda da tabela (lida por leitor de tela). `hideCaption` deixa só pra ele. */
  caption: ReactNode;
  hideCaption?: boolean;
  /** Formata o valor; padrão "+ R$ 1.234,56" / "− R$ 1.234,56". */
  formatAmount?: (v: number) => string;
  /** Linha de total no rodapé. */
  showTotal?: boolean;
  /** O que mostrar sem linhas. */
  empty?: ReactNode;
  onRowClick?: (row: Transaction) => void;
  className?: string;
}

/** Tabela de lançamentos. Entrada em success, saída em danger, sempre com sinal + ou − (não só cor). Rola na horizontal no celular. */
export function TransactionTable({ rows, caption, hideCaption, formatAmount = formatSignedBRL, showTotal, empty, onRowClick, className }: TransactionTableProps) {
  if (rows.length === 0) {
    return (
      <div className={cn('ui-table-wrap', className)}>
        {empty ?? <EmptyState size="compact" title="Nenhum lançamento" description="Os lançamentos do período aparecem aqui." />}
      </div>
    );
  }
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const hasCat = rows.some((r) => r.category != null);
  const hasStatus = rows.some((r) => r.status);
  const tone = (v: number) => (v > 0 ? 'in' : v < 0 ? 'out' : 'zero');
  return (
    <div className={cn('ui-table-wrap', className)} tabIndex={0} role="region" aria-label={typeof caption === 'string' ? caption : 'Lançamentos'}>
      <table className="ui-table ui-tx">
        <caption className={cn('ui-table__caption', hideCaption && 'ui-sr-only')}>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Data</th>
            <th scope="col">Descrição</th>
            {hasCat && <th scope="col">Categoria</th>}
            {hasStatus && <th scope="col"><span className="ui-sr-only">Situação</span></th>}
            <th scope="col" className="ui-num">Valor</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className={cn(onRowClick && 'ui-table__row--click')} onClick={onRowClick ? () => onRowClick(r) : undefined}>
              <td className="ui-tx__date"><time dateTime={r.date}>{formatDay(r.date)}</time></td>
              <td className="ui-tx__desc">
                {onRowClick ? <button type="button" className="ui-tx__link" onClick={(e) => { e.stopPropagation(); onRowClick(r); }}>{r.description}</button> : r.description}
              </td>
              {hasCat && <td className="ui-tx__cat">{r.category}</td>}
              {hasStatus && <td>{r.status && <Badge tone={r.status.tone}>{r.status.label}</Badge>}</td>}
              <td className={cn('ui-num', 'ui-tx__amount', `ui-tx__amount--${tone(r.amount)}`)}>{formatAmount(r.amount)}</td>
            </tr>
          ))}
        </tbody>
        {showTotal && (
          <tfoot>
            <tr>
              <th scope="row" colSpan={2 + (hasCat ? 1 : 0) + (hasStatus ? 1 : 0)}>Total</th>
              <td className={cn('ui-num', 'ui-tx__amount', `ui-tx__amount--${tone(total)}`)}>{formatAmount(total)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
