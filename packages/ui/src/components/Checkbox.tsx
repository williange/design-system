import * as C from '@radix-ui/react-checkbox';
import { forwardRef, useId, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { CheckIcon, MinusIcon } from '../lib/icons';

export interface CheckboxProps extends Omit<C.CheckboxProps, 'children'> {
  /** Texto ao lado. Sem ele, passe aria-label. */
  label?: ReactNode;
  /** Linha de apoio abaixo do texto. */
  description?: ReactNode;
}

/** Caixa de seleção com estado "indeterminado" (checked="indeterminate"). Área de toque de 44 px com o texto. */
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox({ label, description, className, id, ...props }, ref) {
  const auto = useId();
  const cid = id ?? `c${auto.replace(/:/g, '')}`;
  const box = (
    <C.Root ref={ref} id={cid} className={cn('ui-checkbox', !label && className)} aria-describedby={description ? `${cid}-d` : undefined} {...props}>
      <C.Indicator className="ui-checkbox__mark">
        {props.checked === 'indeterminate' ? <MinusIcon /> : <CheckIcon />}
      </C.Indicator>
    </C.Root>
  );
  if (!label) return box;
  return (
    <div className={cn('ui-choice', className)} data-disabled={props.disabled || undefined}>
      {box}
      <div className="ui-choice__text">
        <label htmlFor={cid} className="ui-choice__label">{label}</label>
        {description && <p id={`${cid}-d`} className="ui-choice__desc">{description}</p>}
      </div>
    </div>
  );
});
