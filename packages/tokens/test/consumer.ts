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
