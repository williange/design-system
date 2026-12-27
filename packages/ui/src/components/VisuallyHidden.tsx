import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

/** Texto só pra leitor de tela. */
export const VisuallyHidden = ({ className, ...p }: HTMLAttributes<HTMLSpanElement>) => <span className={cn('ui-sr-only', className)} {...p} />;
