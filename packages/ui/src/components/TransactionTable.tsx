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
  /** `auto` (padrão): tabela quando cabe, cartões quando a caixa tem menos de 640px (vale pra coluna estreita no desktop também).
   *  `table`: sempre tabela, rola de lado. `stack`: sempre cartões. */
  layout?: 'auto' | 'table' | 'stack';
  className?: string;
}

/** Tabela de lançamentos. Entrada em success, saída em danger, sempre com sinal + ou − (não só cor). No celular vira lista de cartões (layout="auto"). */
export function TransactionTable({ rows, caption, hideCaption, formatAmount = formatSignedBRL, showTotal, empty, onRowClick, layout = 'auto', className }: TransactionTableProps) {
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
  // Papéis explícitos: alguns leitores de tela (Safari) perdem a semântica de tabela quando o CSS troca o display das células.
  const r = layout === 'table' ? {} : { table: { role: 'table' }, rg: { role: 'rowgroup' }, row: { role: 'row' }, ch: { role: 'columnheader' }, rh: { role: 'rowheader' }, cell: { role: 'cell' } } as const;
  return (
    <div className={cn('ui-table-wrap', className)} tabIndex={0} role="region" aria-label={typeof caption === 'string' ? caption : 'Lançamentos'}>
      <table className={cn('ui-table', 'ui-tx', layout !== 'table' && `ui-tx--${layout}`)} {...r.table}>
        <caption className={cn('ui-table__caption', hideCaption && 'ui-sr-only')}>{caption}</caption>
        <thead {...r.rg}>
          <tr {...r.row}>
            <th scope="col" {...r.ch}>Data</th>
            <th scope="col" {...r.ch}>Descrição</th>
            {hasCat && <th scope="col" {...r.ch}>Categoria</th>}
            {hasStatus && <th scope="col" {...r.ch}><span className="ui-sr-only">Situação</span></th>}
            <th scope="col" className="ui-num" {...r.ch}>Valor</th>
          </tr>
        </thead>
        <tbody {...r.rg}>
          {rows.map((row) => (
            <tr key={row.id} className={cn(onRowClick && 'ui-table__row--click')} onClick={onRowClick ? () => onRowClick(row) : undefined} {...r.row}>
              <td className="ui-tx__date" {...r.cell}><time dateTime={row.date}>{formatDay(row.date)}</time></td>
              <td className="ui-tx__desc" {...r.cell}>
                {onRowClick ? <button type="button" className="ui-tx__link" onClick={(e) => { e.stopPropagation(); onRowClick(row); }}>{row.description}</button> : row.description}
              </td>
              {hasCat && <td className="ui-tx__cat" {...r.cell}>{row.category}</td>}
              {hasStatus && <td className="ui-tx__status" {...r.cell}>{row.status && <Badge tone={row.status.tone}>{row.status.label}</Badge>}</td>}
              <td className={cn('ui-num', 'ui-tx__amount', `ui-tx__amount--${tone(row.amount)}`)} {...r.cell}>{formatAmount(row.amount)}</td>
            </tr>
          ))}
        </tbody>
        {showTotal && (
          <tfoot {...r.rg}>
            <tr {...r.row}>
              <th scope="row" colSpan={2 + (hasCat ? 1 : 0) + (hasStatus ? 1 : 0)} {...r.rh}>Total</th>
              <td className={cn('ui-num', 'ui-tx__amount', `ui-tx__amount--${tone(total)}`)} {...r.cell}>{formatAmount(total)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
