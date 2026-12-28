import { themes, type ThemeName, type Mode } from '@williange/tokens';
import meta from '@williange/tokens/json/meta.json';
import contrastData from '@williange/tokens/json/contrast.json';

export const COLOR_GROUPS: { title: string; note: string; keys: string[] }[] = [
  { title: 'Fundo e texto', note: 'bg é a página, surface os cartões, surface-raised o que fica por cima.', keys: ['bg', 'surface', 'surface-raised', 'ink', 'ink-muted', 'line'] },
  { title: 'Marca e ação', note: 'primary é botão e seleção; primary-text é a cor da marca usada como texto.', keys: ['primary', 'on-primary', 'primary-text', 'accent', 'on-accent', 'highlight', 'on-highlight', 'panel', 'on-panel', 'focus'] },
  { title: 'Estados', note: 'Sempre com ícone e palavra, nunca só cor.', keys: ['success', 'success-bg', 'danger', 'danger-bg', 'on-danger', 'warning', 'warning-bg', 'info', 'info-bg', 'neutral', 'neutral-bg'] },
  { title: 'Gráficos e degradê', note: 'Paleta de gráfico fora da marca e dos estados. chart-ref é a série de referência (meta, ano anterior), tracejada.', keys: ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-ref', 'gradient-start', 'gradient-end', 'on-gradient'] },
];
const ON: Record<string, string> = { primary: 'on-primary', accent: 'on-accent', highlight: 'on-highlight', panel: 'on-panel', danger: 'on-danger', 'gradient-start': 'on-gradient', 'gradient-end': 'on-gradient', 'success-bg': 'success', 'danger-bg': 'danger', 'warning-bg': 'warning', 'info-bg': 'info', 'neutral-bg': 'neutral' };
export const onFor = (k: string) => ON[k] ?? (/(^bg|surface)/.test(k) ? 'ink' : null);

export function hex(app: ThemeName, mode: Mode, key: string): string {
  const c = themes[app][mode].color as Record<string, any>;
  const [a, b] = key.split(/-(?=\d|start|end)/);
  return b ? c[a][b] : c[key];
}
export function isProvisional(app: ThemeName, mode: Mode, tokenName: string) {
  const p = (meta as any).themes[app].provisional;
  return (mode === 'light' ? p.light : p.dark).includes(tokenName) || (mode === 'dark' && !tokenName.startsWith('color-') && p.light.includes(tokenName));
}
export function refOf(app: ThemeName, mode: Mode, tokenName: string): string | null {
  return (meta as any).themes[app].refs[mode][tokenName] ?? (meta as any).themes[app].refs.light[tokenName] ?? null;
}
export const contrast = contrastData as Record<string, { fg: string; bg: string; min: number; ratio: number; pass: boolean }[]>;
