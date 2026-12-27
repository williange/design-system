import * as Sw from '@radix-ui/react-switch';
import { forwardRef, useId, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface SwitchProps extends Omit<Sw.SwitchProps, 'children'> {
  label?: ReactNode;
  description?: ReactNode;
}

/** Liga/desliga com efeito imediato (pra escolha que só vale ao salvar, use Checkbox). */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch({ label, description, className, id, ...props }, ref) {
  const auto = useId();
  const cid = id ?? `s${auto.replace(/:/g, '')}`;
  const sw = (
    <Sw.Root ref={ref} id={cid} className={cn('ui-switch', !label && className)} aria-describedby={description ? `${cid}-d` : undefined} {...props}>
      <Sw.Thumb className="ui-switch__thumb" />
    </Sw.Root>
  );
  if (!label) return sw;
  return (
    <div className={cn('ui-choice ui-choice--switch', className)} data-disabled={props.disabled || undefined}>
      <div className="ui-choice__text">
        <label htmlFor={cid} className="ui-choice__label">{label}</label>
        {description && <p id={`${cid}-d`} className="ui-choice__desc">{description}</p>}
      </div>
      {sw}
    </div>
  );
});
