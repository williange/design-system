import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { CheckIcon, ClockIcon, InfoIcon, XIcon } from '../lib/icons';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'brand';
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** Ícone à esquerda. `true` usa o ícone padrão do tom; `false` tira. Estado nunca é só cor. */
  icon?: ReactNode | boolean;
}

const DEFAULT_ICON: Record<BadgeTone, ReactNode> = {
  neutral: null, brand: null,
  success: <CheckIcon />, warning: <ClockIcon />, danger: <XIcon />, info: <InfoIcon />,
};

/** Selo de estado. Cada tom usa o par *-bg/* do tema (contraste já testado nos tokens). */
export function Badge({ tone = 'neutral', icon = true, className, children, ...props }: BadgeProps) {
  const ic = icon === true ? DEFAULT_ICON[tone] : icon === false ? null : icon;
  return (
    <span className={cn('ui-badge', `ui-badge--${tone}`, className)} {...props}>
      {ic && <span className="ui-badge__icon" aria-hidden="true">{ic}</span>}
      {children}
    </span>
  );
}
