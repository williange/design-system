import { useId, type CSSProperties, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface ChartFrameProps {
  title: ReactNode;
  description?: ReactNode;
  /** Altura do gráfico em px. Sem ela, a altura acompanha a largura: 200px no celular, até 340px numa caixa larga. */
  height?: number;
  /** Tabela com os mesmos dados, só pra leitor de tela. */
  table: { columns: string[]; rows: (string | number)[][] };
  legend?: { label: ReactNode; color: string; dashed?: boolean }[];
  className?: string;
  children: ReactNode;
}

/** Moldura comum: título, legenda própria (marcador + texto) e tabela escondida com os dados. */
export function ChartFrame({ title, description, height, table, legend, className, children }: ChartFrameProps) {
  const id = useId();
  return (
    <figure className={cn('ui-chart', className)} aria-labelledby={`${id}-t`}>
      <figcaption className="ui-chart__head">
        <span className="ui-chart__title" id={`${id}-t`}>{title}</span>
        {description && <span className="ui-chart__desc">{description}</span>}
      </figcaption>
      {legend && legend.length > 1 && (
        <ul className="ui-chart__legend" aria-hidden="true">
          {legend.map((l, i) => (
            <li key={i}><span className={cn('ui-chart__swatch', l.dashed && 'ui-chart__swatch--dashed')} style={{ background: l.dashed ? undefined : l.color, color: l.color }} />{l.label}</li>
          ))}
        </ul>
      )}
      <div className="ui-chart__plot" style={height ? ({ '--ui-chart-h': `${height}px` } as CSSProperties) : undefined} aria-hidden="true">{children}</div>
      {/* A tabela fica dentro de um bloco escondido: tabela com position:absolute direto ainda estica a página em alguns navegadores. */}
      <div className="ui-sr-only ui-chart__data">
      <table>
        <thead><tr>{table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((v, j) => (j === 0 ? <th key={j} scope="row">{v}</th> : <td key={j}>{v}</td>))}</tr>)}</tbody>
      </table>
      </div>
    </figure>
  );
}
