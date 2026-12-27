// Contraste WCAG 2.x entre pares semânticos. Texto: 4,5:1. Gráfico/foco: 3:1.
const lum = (hex) => {
  const h = hex.replace('#', ''); const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
export const PAIRS = [
  ['ink', 'bg', 4.5], ['ink', 'surface', 4.5], ['ink-muted', 'bg', 4.5], ['ink-muted', 'surface', 4.5],
  ['primary-text', 'bg', 4.5], ['primary-text', 'surface', 4.5], ['on-primary', 'primary', 4.5],
  ['on-accent', 'accent', 4.5], ['on-highlight', 'highlight', 4.5], ['on-panel', 'panel', 4.5], ['on-gradient', 'gradient-start', 4.5], ['on-gradient', 'gradient-end', 4.5], ['on-danger', 'danger', 4.5],
  ['success', 'surface', 4.5], ['danger', 'surface', 4.5],
  ['success', 'success-bg', 4.5], ['danger', 'danger-bg', 4.5], ['warning', 'warning-bg', 4.5], ['info', 'info-bg', 4.5], ['neutral', 'neutral-bg', 4.5],
  ['chart-1', 'surface', 3], ['chart-2', 'surface', 3], ['chart-3', 'surface', 3], ['chart-4', 'surface', 3], ['chart-ref', 'surface', 3], ['focus', 'bg', 3],
];
export function contrast(colors) {
  return PAIRS.map(([fg, bg, min]) => {
    const r = ratio(colors[fg], colors[bg]);
    return { fg, bg, min, ratio: Math.round(r * 100) / 100, pass: r >= min };
  });
}
