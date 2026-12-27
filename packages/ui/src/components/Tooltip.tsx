import * as T from '@radix-ui/react-tooltip';
import type { ReactElement, ReactNode } from 'react';

export const TooltipProvider = T.Provider;

export interface TooltipProps {
  content: ReactNode;
  /** Um único elemento focável (botão, link). */
  children: ReactElement;
  side?: 'top' | 'right' | 'bottom' | 'left';
  delayDuration?: number;
}

/** Dica curta ao passar o mouse ou focar. Não coloque informação essencial só aqui (toque não mostra hover). */
export function Tooltip({ content, children, side = 'top', delayDuration = 300 }: TooltipProps) {
  return (
    <T.Root delayDuration={delayDuration}>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content side={side} sideOffset={6} className="ui-tooltip">
          {content}
          <T.Arrow className="ui-tooltip__arrow" width={10} height={5} />
        </T.Content>
      </T.Portal>
    </T.Root>
  );
}
