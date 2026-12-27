import type { Preview } from '@storybook/react-vite';
import '@williange/tokens/css/all.css';
import '../src/docs.css';
import { themeNames } from '@williange/tokens';

const preview: Preview = {
  globalTypes: {
    app: {
      description: 'Tema do app',
      toolbar: { title: 'App', icon: 'paintbrush', items: themeNames.map((t) => ({ value: t, title: t[0].toUpperCase() + t.slice(1) })), dynamicTitle: true },
    },
    mode: {
      description: 'Claro ou escuro',
      toolbar: { title: 'Modo', icon: 'mirror', items: [{ value: 'light', title: 'Claro' }, { value: 'dark', title: 'Escuro' }], dynamicTitle: true },
    },
  },
  initialGlobals: { app: 'somar', mode: 'light' },
  decorators: [
    (Story, ctx) => (
      <div data-app={ctx.globals.app} data-theme={ctx.globals.mode} className="ds-canvas">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: 'fullscreen', controls: { disable: true }, actions: { disable: true } },
};
export default preview;
