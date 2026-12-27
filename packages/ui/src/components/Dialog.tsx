import * as D from '@radix-ui/react-dialog';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { XIcon } from '../lib/icons';

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export interface DialogContentProps extends Omit<ComponentPropsWithoutRef<typeof D.Content>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Botões no rodapé (ex.: Cancelar + Confirmar). */
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** Esconde o X do canto (use só se o rodapé tiver como fechar). */
  hideClose?: boolean;
}

/** Janela modal. Título obrigatório (leitor de tela anuncia), foco preso, Esc fecha. No celular vira folha de baixo. */
export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { title, description, footer, size = 'md', hideClose, className, children, ...props },
  ref,
) {
  return (
    <D.Portal>
      <D.Overlay className="ui-dialog__overlay" />
      <D.Content ref={ref} className={cn('ui-dialog', `ui-dialog--${size}`, className)} {...(description ? {} : { 'aria-describedby': undefined })} {...props}>
        <div className="ui-dialog__header">
          <D.Title className="ui-dialog__title">{title}</D.Title>
          {description && <D.Description className="ui-dialog__desc">{description}</D.Description>}
        </div>
        {children && <div className="ui-dialog__body">{children}</div>}
        {footer && <div className="ui-dialog__footer">{footer}</div>}
        {!hideClose && (
          <D.Close className="ui-icon-btn ui-dialog__close" aria-label="Fechar"><XIcon /></D.Close>
        )}
      </D.Content>
    </D.Portal>
  );
});
