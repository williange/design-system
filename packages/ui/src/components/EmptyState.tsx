import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { InboxIcon } from '../lib/icons';

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  /** Botão ou link pro próximo passo (ex.: "Importar extrato"). */
  action?: ReactNode;
  /** Ícone; `null` tira. */
  icon?: ReactNode | null;
  /** `compact` pra dentro de tabela ou card pequeno. */
  size?: 'default' | 'compact';
  className?: string;
}

/** Estado vazio: diz o que falta e oferece o próximo passo. */
export function EmptyState({ title, description, action, icon, size = 'default', className }: EmptyStateProps) {
  const ic = icon === undefined ? <InboxIcon /> : icon;
  return (
    <div className={cn('ui-empty', `ui-empty--${size}`, className)}>
      {ic && <div className="ui-empty__icon" aria-hidden="true">{ic}</div>}
      <p className="ui-empty__title">{title}</p>
      {description && <p className="ui-empty__desc">{description}</p>}
      {action && <div className="ui-empty__action">{action}</div>}
    </div>
  );
}
