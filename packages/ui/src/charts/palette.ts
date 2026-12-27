/** Cores que um gráfico pode usar. `chart-*` é a paleta de dados do tema (fora da marca e dos estados);
 *  `chart-ref` é a série de referência (meta, ano anterior), em tom neutro; use com `dashed`.
 *  `success`/`danger` são só pra entrada/saída/estouro (regra do Somar, vale pra todos). */
export type ChartColor = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-ref' | 'success' | 'danger' | 'warning' | 'info' | 'neutral';
export const CHART_SEQUENCE: ChartColor[] = ['chart-1', 'chart-2', 'chart-3', 'chart-4'];
export const colorVar = (c: ChartColor) => `var(--ds-color-${c})`;
/** Cor da série i quando não foi escolhida: cicla chart-1..4. Mais de 4 séries repete; prefira agrupar em "Outros". */
export const seriesColor = (i: number, c?: ChartColor) => colorVar(c ?? CHART_SEQUENCE[i % CHART_SEQUENCE.length]);
