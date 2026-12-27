import { Slot } from '@radix-ui/react-slot';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '../lib/cn';
import { Spinner } from './Spinner';

/** `inverse` e `inverse-outline` são pra cima de fundo escuro ou com degradê (Card panel, TicketCard, StatCard panel). */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse' | 'inverse-outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Mostra o indicador e bloqueia cliques, mantendo a largura. */
  loading?: boolean;
  /** Renderiza o filho (ex.: <Link>) com o estilo do botão. */
  asChild?: boolean;
  /** Ocupa a largura toda. */
  block?: boolean;
}

/** Botão. `md` e `lg` têm altura mínima de 44 px (alvo de toque). */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, asChild = false, block = false, className, children, disabled, type, ...props },
  ref,
) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? 'button')}
      className={cn('ui-btn', `ui-btn--${variant}`, `ui-btn--${size}`, block && 'ui-btn--block', className)}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      {...props}
    >
      {asChild ? children : (
        <>
          {loading && <Spinner className="ui-btn__spinner" label="Aguarde" />}
          <span className="ui-btn__label">{children}</span>
        </>
      )}
    </Comp>
  );
});
