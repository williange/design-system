import axe from 'axe-core';
import { expect } from 'vitest';

/** Roda o axe e falha listando as violações. Contraste fica fora: jsdom não calcula cor, e os pares já são testados em @williange/tokens. */
export async function expectNoA11yViolations(node: Element = document.body) {
  const r = await axe.run(node, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  const msg = r.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`).join('\n');
  expect(r.violations, msg).toHaveLength(0);
}
