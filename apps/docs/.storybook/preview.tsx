import type { Preview } from '@storybook/react-vite';
import { useEffect } from 'react';
import '@williange/tokens/css/all.css';
import '@williange/ui/styles.css';
import '../src/docs.css';
import { themeNames } from '@williange/tokens';
import { ToastProvider, TooltipProvider } from '@williange/ui';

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
    (Story, ctx) => {
      const { app, mode } = ctx.globals as { app: string; mode: string };
      // Dialog, Select, Tooltip e Toast abrem num portal no <body>: o tema precisa estar no <html> também.
      useEffect(() => {
        document.documentElement.dataset.app = app;
        document.documentElement.dataset.theme = mode;
      }, [app, mode]);
      return (
        <TooltipProvider>
          <ToastProvider>
            <div data-app={app} data-theme={mode} className="ds-canvas">
              <Story />
            </div>
          </ToastProvider>
        </TooltipProvider>
      );
    },
  ],
  parameters: { layout: 'fullscreen', controls: { disable: true }, actions: { disable: true } },
};
export default preview;
