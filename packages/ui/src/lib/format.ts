/** Formatação pt-BR usada pelos padrões (tabela, card de número). */
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const num = new Intl.NumberFormat('pt-BR');
const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' });
const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });

export const formatBRL = (v: number) => brl.format(v);
/** Valor com sinal explícito: "+ R$ 10,00" / "− R$ 10,00" (sinal de menos tipográfico). */
export const formatSignedBRL = (v: number) => (v > 0 ? '+ ' : v < 0 ? '− ' : '') + brl.format(Math.abs(v));
export const formatNumber = (v: number) => num.format(v);
export const formatPercent = (ratio: number) => pct.format(ratio);
/** Recebe 'AAAA-MM-DD' ou Date e devolve 'DD/MM'. */
export const formatDay = (d: string | Date) => day.format(typeof d === 'string' ? new Date(d + (d.length === 10 ? 'T00:00:00Z' : '')) : d);
