// Renderiza toda história do Storybook em todos os temas × claro/escuro e roda o axe em cada uma.
import { cleanup, render } from '@testing-library/react';
import axe from 'axe-core';
import { themeNames } from '@williange/tokens';
import { ToastProvider, TooltipProvider } from '@williange/ui';
import { afterEach, describe, expect, it } from 'vitest';
import * as Base from '../src/Base.stories';
import * as Estrutura from '../src/Estrutura.stories';
import * as Padroes from '../src/Padroes.stories';
import * as Temas from '../src/Temas.stories';
import * as Formularios from '../src/Formularios.stories';
import * as Retorno from '../src/Retorno.stories';
import * as Navegacao from '../src/Navegacao.stories';
import * as Dados from '../src/Dados.stories';
import * as Marcas from '../src/Marcas.stories';
import * as Responsivo from '../src/Responsivo.stories';
import * as Sites from '../src/Sites.stories';

afterEach(() => cleanup());
class RO { observe() {} unobserve() {} disconnect() {} }
(globalThis as any).ResizeObserver ??= RO;

const MODS = { Responsivo, Base, Formularios, Retorno, Estrutura, Navegacao, Padroes, Dados, Sites, Marcas, Temas } as Record<string, Record<string, any>>;
const stories = Object.entries(MODS).flatMap(([g, m]) => Object.entries(m).filter(([k, v]) => k !== 'default' && typeof v?.render === 'function').map(([k, v]) => [`${g}/${v.name ?? k}`, v.render] as const));

describe.each(themeNames.flatMap((app) => (['light', 'dark'] as const).map((mode) => [app, mode] as const)))('%s %s', (app, mode) => {
  it.each(stories)('%s renderiza sem violação de acessibilidade', async (_name, renderFn) => {
    const { container } = render(
      <TooltipProvider><ToastProvider>
        <div data-app={app} data-theme={mode}>{renderFn({}, { globals: { app, mode } })}</div>
      </ToastProvider></TooltipProvider>,
    );
    expect(container.textContent!.length).toBeGreaterThan(10);
    const r = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
