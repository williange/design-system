import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { useFieldControlProps } from './Field';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  /** Conteúdo fixo antes do texto (ex.: "R$"). */
  prefix?: ReactNode;
  /** Conteúdo fixo depois do texto (ex.: "kg"). */
  suffix?: ReactNode;
  invalid?: boolean;
}

/** Campo de texto. Dentro de <Field>, herda id, aria-describedby e aria-invalid. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, prefix, suffix, invalid, id, required, 'aria-describedby': describedBy, 'aria-invalid': ariaInvalid, ...props },
  ref,
) {
  const aria = useFieldControlProps({ id, required, 'aria-describedby': describedBy, 'aria-invalid': invalid || ariaInvalid });
  const input = <input ref={ref} className={cn('ui-input', !(prefix || suffix) && className)} {...aria} {...props} />;
  if (!prefix && !suffix) return input;
  return (
    <div className={cn('ui-input-group', className)} data-invalid={aria['aria-invalid'] ? true : undefined}>
      {prefix && <span className="ui-input-group__addon" aria-hidden="true">{prefix}</span>}
      {input}
      {suffix && <span className="ui-input-group__addon" aria-hidden="true">{suffix}</span>}
    </div>
  );
});
