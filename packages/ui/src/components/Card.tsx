import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** `surface` (padrão), `raised` (em cima de outro cartão) ou `panel` (degradê da marca, texto on-panel). */
  variant?: 'surface' | 'raised' | 'panel';
  /** Tira o padding pra conteúdo de borda a borda (tabela, gráfico). */
  flush?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ variant = 'surface', flush, className, ...p }, ref) {
  return <div ref={ref} className={cn('ui-card', `ui-card--${variant}`, flush && 'ui-card--flush', className)} {...p} />;
});
export const CardHeader = ({ className, ...p }: HTMLAttributes<HTMLDivElement>) => <div className={cn('ui-card__header', className)} {...p} />;
export const CardTitle = ({ className, as: As = 'h3', ...p }: HTMLAttributes<HTMLHeadingElement> & { as?: 'h2' | 'h3' | 'h4' }) => <As className={cn('ui-card__title', className)} {...p} />;
export const CardDescription = ({ className, ...p }: HTMLAttributes<HTMLParagraphElement>) => <p className={cn('ui-card__desc', className)} {...p} />;
export const CardContent = ({ className, ...p }: HTMLAttributes<HTMLDivElement>) => <div className={cn('ui-card__content', className)} {...p} />;
export const CardFooter = ({ className, ...p }: HTMLAttributes<HTMLDivElement>) => <div className={cn('ui-card__footer', className)} {...p} />;
