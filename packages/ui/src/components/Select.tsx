import * as S from '@radix-ui/react-select';
import { forwardRef, useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from '../lib/icons';
import { useFieldControlProps } from './Field';

export interface SelectOption {
  /** Pode ser "" (ex.: "Todas", "Sem categoria"): o Select troca por um valor interno, já que o Radix não aceita vazio. */
  value: string;
  label: ReactNode;
  disabled?: boolean;
}
/** Valor interno que representa "" (o Radix Select reserva "" pra "nada escolhido"). */
const EMPTY = '__ds-empty__';
export interface SelectProps extends Omit<S.SelectProps, 'children'> {
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  id?: string;
  invalid?: boolean;
  'aria-label'?: string;
  'aria-describedby'?: string;
}

/** Lista de opções (Radix Select): teclado, leitura de tela e portal já resolvidos. */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  { options, placeholder = 'Escolha', className, id, invalid, required, 'aria-label': ariaLabel, 'aria-describedby': describedBy, value, defaultValue, onValueChange, name, disabled, form, ...root },
  ref,
) {
  const hasEmpty = options.some((o) => o.value === '');
  const [cur, setCur] = useState(defaultValue);
  // Só codificar vazio se existe uma opção vazia; não sequestrar valores legítimos.
  let sentinel = EMPTY;
  while (options.some((o) => o.value === sentinel)) sentinel += '_';
  const toInner = (v: string | undefined) => (hasEmpty && v === '' ? sentinel : v);
  const toOuter = (v: string) => (hasEmpty && v === sentinel ? '' : v);
  // Com opção vazia + name, o valor do formulário vai num input escondido (o select nativo do Radix mandaria o valor interno).
  const ownInput = hasEmpty && name != null;
  const aria = useFieldControlProps({ id, required, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  return (
    <>
    <S.Root required={aria.required} disabled={disabled} form={form} {...root}
      value={toInner(value ?? cur) ?? ''}
      name={ownInput ? undefined : name}
      onValueChange={(v) => { setCur(toOuter(v)); onValueChange?.(toOuter(v)); }}>
      <S.Trigger
        ref={ref}
        className={cn('ui-select', className)}
        id={aria.id}
        aria-label={ariaLabel}
        aria-describedby={aria['aria-describedby']}
        aria-invalid={aria['aria-invalid']}
      >
        <S.Value placeholder={placeholder} />
        <S.Icon className="ui-select__icon"><ChevronDownIcon /></S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Content className="ui-select__content ui-popover" position="popper" sideOffset={6}>
          <S.ScrollUpButton className="ui-select__scroll"><ChevronUpIcon /></S.ScrollUpButton>
          <S.Viewport className="ui-select__viewport">
            {options.map((o) => (
              <S.Item key={o.value} value={toInner(o.value)!} disabled={o.disabled} className="ui-select__item">
                <S.ItemText>{o.label}</S.ItemText>
                <S.ItemIndicator className="ui-select__check"><CheckIcon /></S.ItemIndicator>
              </S.Item>
            ))}
          </S.Viewport>
          <S.ScrollDownButton className="ui-select__scroll"><ChevronDownIcon /></S.ScrollDownButton>
        </S.Content>
      </S.Portal>
    </S.Root>
    {ownInput && <input type="hidden" name={name} value={value ?? cur ?? ''} disabled={disabled} form={form} />}
    </>
  );
});
