// Checagem de tipos do pacote gerado (rodada pelo teste com tsc --noEmit).
import { themes, getTheme, vars, themeNames, type ThemeName, type Theme } from '../dist/ts/index.js';
const t: Theme = getTheme('pista', 'dark');
const bg: string = t.color.bg;
const pad: number = t.space['4'];
const r: number = themes.somar.light.radius.md;
const v: string = vars.color['on-primary'];
const n: readonly ThemeName[] = themeNames;
// @ts-expect-error tema que não existe
getTheme('outro');
export { bg, pad, r, v, n };
import { breakpoints, containers, media, fluid, type Breakpoint } from '../dist/ts/index.js';
const bp: number = breakpoints['3xl'];
const k: Breakpoint = 'md';
const cw: number = containers.content;
const q: string = media['below-sm'];
const g: number = fluid['space-gutter'].max;
const gv: string = vars.space.gutter;
const bv: string = vars.breakpoint['2xl'];
export { bp, k, cw, q, g, gv, bv };
