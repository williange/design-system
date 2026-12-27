import type { Meta, StoryObj } from '@storybook/react-vite';
import { PistaLogo, PistaMark, pistaIcons } from '@williange/ui/brands/pista';

const meta: Meta = { title: 'Marcas/Pista' };
export default meta;

/** Em `@williange/ui/brands/pista`. A marca tem cores fixas da identidade; os ícones seguem currentColor. */
export const Pista: StoryObj = {
  name: 'Logo e pictogramas do Pista',
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      <h1 className="ds-h1">Pista</h1>
      <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <PistaLogo size={40} /><PistaLogo /><PistaMark title="Pista" size={48} />
      </div>
      <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 96px), 1fr))', gap: 12, padding: 0, margin: 0, listStyle: 'none' }}>
        {Object.entries(pistaIcons).map(([name, Icon]) => (
          <li key={name} className="ds-card" style={{ display: 'grid', justifyItems: 'center', gap: 8, padding: 12 }}>
            <Icon width={28} height={28} />
            <code style={{ fontSize: 12 }}>{name}</code>
          </li>
        ))}
      </ul>
      <p className="ds-meta">home, exam, routes, english, plan, timer, source e plane vêm da direção de identidade A. book, chart, speaker, settings e ticket foram desenhados no mesmo traço.</p>
    </div>
  ),
};
