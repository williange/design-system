import type { ReactNode } from 'react';
import {
  Text,
  Bar, BarChart as RBarChart, CartesianGrid, Cell, ComposedChart, Line, LineChart as RLineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { formatNumber, formatPercent } from '../lib/format';
import { ChartFrame } from './ChartFrame';
import { ChartTooltip } from './ChartTooltip';
import { seriesColor, type ChartColor } from './palette';

export interface Series {
  key: string;
  label: string;
  color?: ChartColor;
  /** Linha tracejada (ex.: meta, ano anterior, projeção). Só em LineChart e na linha do ComboChart. */
  dashed?: boolean;
}
/** Linha horizontal de referência no eixo dos valores (ex.: nota de corte, orçamento, meta). */
export interface ChartReference { value: number; label: string }
type Row = Record<string, string | number>;
interface CommonProps {
  title: ReactNode;
  description?: ReactNode;
  height?: number;
  /** Formata valores no eixo, tooltip e tabela escondida. Padrão: número pt-BR. Use formatBRL pra dinheiro. */
  format?: (v: number) => string;
  className?: string;
}
export interface CartesianChartProps extends CommonProps {
  data: Row[];
  /** Campo do eixo X (ex.: "mes"). */
  x: string;
  series: Series[];
}

const AXIS = { stroke: 'var(--ds-color-line)', tick: { fill: 'var(--ds-color-ink-muted)', fontSize: 12 }, tickLine: false } as const;
/** Eixo do tempo (linha): pula rótulos que não cabem (celular) em vez de sobrepor. */
const CAT_AXIS = { ...AXIS, interval: 'preserveStartEnd', minTickGap: 12 } as const;
/** Rótulo de categoria (barras): todos aparecem, quebrando em até 2 linhas na largura da própria barra. */
function CatTick(p: any) {
  const band = p.width && p.visibleTicksCount ? p.width / p.visibleTicksCount : 80;
  return <Text x={p.x} y={p.y + 4} width={Math.max(32, band - 6)} maxLines={2} textAnchor="middle" verticalAnchor="start" fill="var(--ds-color-ink-muted)" fontSize={12}>{String(p.payload?.value ?? '')}</Text>;
}
const BAR_CAT_AXIS = { ...AXIS, interval: 0, tick: <CatTick />, height: 40 } as const;
const GRID = { stroke: 'var(--ds-color-line)', strokeDasharray: '3 4', vertical: false } as const;
const CURSOR = { fill: 'var(--ds-color-surface-raised)' };
const compact = (format: (v: number) => string) => (v: number) => (Math.abs(v) >= 1000 ? new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(v) : format(v));
const tableOf = (data: Row[], x: string, series: Series[], format: (v: number) => string) => ({
  columns: [x, ...series.map((s) => s.label)],
  rows: data.map((d) => [String(d[x]), ...series.map((s) => format(Number(d[s.key])))]),
});

export interface BarChartProps extends CartesianChartProps {
  stacked?: boolean;
  /** `vertical` (colunas, padrão) ou `horizontal` (barras deitadas; bom pra rótulos longos). */
  orientation?: 'vertical' | 'horizontal';
  /** Linha de referência no eixo dos valores (ex.: nota de corte, orçamento). */
  reference?: ChartReference;
}

/** Barras por categoria/período. Ex.: entrada × saída por mês com color 'success' e 'danger'. */
export function BarChart({ title, description, data, x, series, height, format = formatNumber, className, stacked, orientation = 'vertical', reference }: BarChartProps) {
  const horiz = orientation === 'horizontal';
  const legend = series.map((s, i) => ({ label: s.label, color: seriesColor(i, s.color) }));
  return (
    <ChartFrame title={title} description={description ?? (reference ? `Linha: ${reference.label}` : undefined)} height={height} legend={legend} table={tableOf(data, x, series, format)} className={className}>
      <ResponsiveContainer width="100%" height="100%">
        <RBarChart data={data} layout={horiz ? 'vertical' : 'horizontal'} margin={{ top: horiz && reference ? 24 : 8, right: horiz ? 24 : 8, bottom: 0, left: 0 }} barGap={4}>
          <CartesianGrid {...GRID} vertical={horiz} horizontal={!horiz} />
          {horiz ? (
            <>
              <XAxis type="number" {...AXIS} tickFormatter={compact(format)} />
              <YAxis type="category" dataKey={x} {...AXIS} axisLine={false} width={112} />
            </>
          ) : (
            <>
              <XAxis dataKey={x} {...BAR_CAT_AXIS} />
              <YAxis {...AXIS} axisLine={false} width={56} tickFormatter={compact(format)} />
            </>
          )}
          <Tooltip cursor={CURSOR} content={(p: any) => <ChartTooltip {...p} format={format} />} />
          {series.map((s, i) => (
            <Bar key={s.key} dataKey={s.key} name={s.label} fill={seriesColor(i, s.color)} radius={stacked ? 0 : horiz ? [0, 4, 4, 0] : [4, 4, 0, 0]} stackId={stacked ? 'a' : undefined} maxBarSize={40} isAnimationActive={false} />
          ))}
          {reference && (
            <ReferenceLine {...(horiz ? { x: reference.value } : { y: reference.value })} stroke="var(--ds-color-ink)" strokeWidth={2} strokeDasharray="6 4"
              label={{ value: reference.label, position: horiz ? 'top' : 'insideBottomRight', fill: 'var(--ds-color-ink)', fontSize: 12 }} ifOverflow="extendDomain" />
          )}
        </RBarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

const refLine = (reference: ChartReference) => (
  <ReferenceLine y={reference.value} stroke="var(--ds-color-chart-ref)" strokeWidth={2} strokeDasharray="6 4"
    label={{ value: reference.label, position: 'insideBottomRight', fill: 'var(--ds-color-ink-muted)', fontSize: 12 }} ifOverflow="extendDomain" />
);
const DASH = '6 5';
const legendOf = (series: Series[]) => series.map((s, i) => ({ label: s.label, color: seriesColor(i, s.color), dashed: s.dashed }));

export interface LineChartProps extends CartesianChartProps {
  /** Linha tracejada de referência (ex.: 70% de acerto). */
  reference?: ChartReference;
  /** Curva suave (padrão) ou reta entre pontos. */
  curve?: 'monotone' | 'linear';
}
/** Linhas ao longo do tempo (ex.: saldo por mês). Várias séries; `dashed` pra meta/ano anterior; `reference` pra linha de corte. */
export function LineChart({ title, description, data, x, series, height, format = formatNumber, className, reference, curve = 'monotone' }: LineChartProps) {
  return (
    <ChartFrame title={title} description={description ?? (reference ? `Linha tracejada: ${reference.label}` : undefined)} height={height} legend={legendOf(series)} table={tableOf(data, x, series, format)} className={className}>
      <ResponsiveContainer width="100%" height="100%">
        <RLineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid {...GRID} />
          <XAxis dataKey={x} {...CAT_AXIS} />
          <YAxis {...AXIS} axisLine={false} width={56} tickFormatter={compact(format)} />
          <Tooltip cursor={{ stroke: 'var(--ds-color-line)' }} content={(p: any) => <ChartTooltip {...p} format={format} />} />
          {series.map((s, i) => (
            <Line key={s.key} type={curve} dataKey={s.key} name={s.label} stroke={seriesColor(i, s.color)} strokeWidth={s.dashed ? 2 : 2.5} strokeDasharray={s.dashed ? DASH : undefined}
              dot={s.dashed ? false : { r: 3, fill: 'var(--ds-color-surface)', strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
          ))}
          {reference && refLine(reference)}
        </RLineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export interface ComboChartProps extends CommonProps {
  data: Row[];
  x: string;
  /** Séries em barra (ex.: gasto por mês). */
  bars: Series[];
  /** Séries em linha por cima (ex.: média, saldo acumulado). Use `dashed` pra meta. */
  lines: Series[];
  reference?: ChartReference;
}
/** Barras + linha no mesmo eixo (ex.: gasto mensal e média móvel). Mesmo formato pros dois. */
export function ComboChart({ title, description, data, x, bars, lines, height, format = formatNumber, className, reference }: ComboChartProps) {
  const all = [...bars, ...lines];
  const color = (s: Series) => seriesColor(all.indexOf(s), s.color);
  return (
    <ChartFrame title={title} description={description ?? (reference ? `Linha tracejada: ${reference.label}` : undefined)} height={height}
      legend={all.map((s) => ({ label: s.label, color: color(s), dashed: s.dashed }))} table={tableOf(data, x, all, format)} className={className}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }} barGap={4}>
          <CartesianGrid {...GRID} />
          <XAxis dataKey={x} {...AXIS} />
          <YAxis {...AXIS} axisLine={false} width={56} tickFormatter={compact(format)} />
          <Tooltip cursor={CURSOR} content={(p: any) => <ChartTooltip {...p} format={format} />} />
          {bars.map((s) => <Bar key={s.key} dataKey={s.key} name={s.label} fill={color(s)} radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false} />)}
          {lines.map((s) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={color(s)} strokeWidth={2.5} strokeDasharray={s.dashed ? DASH : undefined}
              dot={s.dashed ? false : { r: 3, fill: 'var(--ds-color-surface)', strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
          ))}
          {reference && refLine(reference)}
        </ComposedChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export interface DonutChartProps extends CommonProps {
  data: { name: string; value: number; color?: ChartColor }[];
  /** Texto no centro (ex.: total). */
  centerLabel?: ReactNode;
}

/** Rosca de partes de um total (ex.: gasto por categoria). Até 4 fatias; agrupe o resto em "Outros". */
export function DonutChart({ title, description, data, height, format = formatNumber, centerLabel, className }: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const legend = data.map((d, i) => ({ label: `${d.name} · ${formatPercent(d.value / total).replace('+', '')}`, color: seriesColor(i, d.color) }));
  return (
    <ChartFrame
      title={title} description={description} height={height} legend={legend} className={className}
      table={{ columns: ['Parte', 'Valor', 'Fatia'], rows: data.map((d) => [d.name, format(d.value), formatPercent(d.value / total).replace('+', '')]) }}
    >
      <div className="ui-donut">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={(p: any) => <ChartTooltip {...p} label="" format={format} />} />
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="var(--ds-color-surface)" strokeWidth={2} isAnimationActive={false}>
              {data.map((d, i) => <Cell key={d.name} fill={seriesColor(i, d.color)} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {centerLabel && <div className="ui-donut__center">{centerLabel}</div>}
      </div>
    </ChartFrame>
  );
}
