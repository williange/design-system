import type { ReactNode } from 'react';

interface Entry { name?: ReactNode; value?: number | string; color?: string; dataKey?: string | number }
export interface ChartTooltipProps { active?: boolean; payload?: readonly Entry[]; label?: ReactNode; format: (v: number) => string }

/** Caixa do tooltip com cores do tema (surface-raised, ink, line). */
export function ChartTooltip({ active, payload, label, format }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="ui-chart-tip">
      {label != null && label !== '' && <div className="ui-chart-tip__label">{label}</div>}
      {payload.map((p, i) => (
        <div key={String(p.dataKey ?? i)} className="ui-chart-tip__row">
          <span className="ui-chart__swatch" style={{ background: p.color }} />
          <span>{p.name}</span>
          <b>{typeof p.value === 'number' ? format(p.value) : p.value}</b>
        </div>
      ))}
    </div>
  );
}
