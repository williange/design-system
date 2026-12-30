import { forwardRef, useCallback, useEffect, useId, useRef, useState, type ForwardedRef, type KeyboardEvent } from 'react';
import { cn } from '../lib/cn';
import { checkDecimalOptions, formatDecimal, parseDecimalInput, stepDecimal, validateDecimalValue, type DecimalOptions, type DecimalValidation, type DecimalValue } from '../lib/decimal';
import { Button } from './Button';
import { useField } from './Field';
import { Input, type InputProps } from './Input';

export interface DecimalInputProps extends Omit<InputProps, 'type' | 'inputMode' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'>, DecimalOptions {
  /** Canonical decimal string (period separator); null is empty. */
  value?: DecimalValue;
  defaultValue?: DecimalValue;
  /** Called only for a valid value, including null when optional. No rounding. */
  onValueChange?: (value: DecimalValue) => void;
  /** Observes validity (including initial/external values). Invalid drafts do not replace the last valid value. */
  onValidationChange?: (result: DecimalValidation) => void;
  /** Minimum visible fraction places; does not change the stored value. */
  minimumFractionDigits?: number;
}

export type MoneyInputProps = Omit<DecimalInputProps, 'precision' | 'minimumFractionDigits' | 'allowCurrencyPrefix'>;

export interface QuantityStepperProps extends DecimalInputProps {
  /** Exact increment in canonical notation; positive and within precision. */
  step?: string;
  decrementLabel?: string;
  incrementLabel?: string;
}

// The canonical decimal string also carries scale. A parent may intentionally
// normalize trailing zeros without changing the numerical value/caret.
function sameDecimal(a: DecimalValue | undefined, b: DecimalValue | undefined) {
  const strip = (v: string) => v.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  return typeof a === 'string' && typeof b === 'string' ? strip(a) === strip(b) : a === b;
}
const uncommitted = { valid: false, reason: 'uncommitted', message: 'Valor ainda não confirmado. Revise ou aguarde a atualização.' } as const;

interface NumericFieldProps extends DecimalInputProps {
  stepper?: { step: string; decrementLabel: string; incrementLabel: string };
  inputRef: ForwardedRef<HTMLInputElement>;
}

function NumericField({
  value, defaultValue = null, onValueChange, onValidationChange, precision = 6, minimumFractionDigits = 0,
  allowNegative = false, allowCurrencyPrefix = false, min, max, required, invalid, disabled, readOnly,
  name, id, className, onFocus, onBlur, onKeyDown, onInvalid, 'aria-invalid': ariaInvalid, 'aria-describedby': describedBy,
  inputRef, stepper, ...props
}: NumericFieldProps) {
  const field = useField();
  const options = { precision, allowNegative, allowCurrencyPrefix, min, max, required: required ?? field?.required ?? false };
  checkDecimalOptions(options);
  if (!Number.isInteger(minimumFractionDigits) || minimumFractionDigits < 0 || minimumFractionDigits > precision) throw new RangeError('minimumFractionDigits deve estar entre 0 e precision.');
  if (stepper && (!validateDecimalValue(stepper.step, { precision }).valid || !stepDecimal('0', stepper.step, 1, { precision }))) throw new RangeError('step deve ser um decimal canônico positivo dentro da precisão.');
  const auto = useId();
  const errorId = `${id ?? field?.id ?? auto}-decimal-error`;
  const controlled = value !== undefined;
  const [internal, setInternal] = useState<DecimalValue>(defaultValue);
  const current = controlled ? value : internal;
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const previous = useRef(value);
  const lastEmitted = useRef<DecimalValue | undefined>(undefined);
  const input = useRef<HTMLInputElement | null>(null);
  const callback = useRef(onValidationChange);
  callback.current = onValidationChange;

  // A controlled update from the application (rather than our own callback)
  // replaces the old draft, including invalid drafts. A matching echo retains the caret.
  useEffect(() => {
    if (previous.current !== value) {
      if (!sameDecimal(value, lastEmitted.current) || !focused) setDraft(null);
      previous.current = value;
      lastEmitted.current = undefined;
    }
  }, [value, focused]);

  const committed = validateDecimalValue(current, options);
  const result = draft === null ? committed : parseDecimalInput(draft, options);
  const awaiting = (candidate: DecimalValidation) => controlled && candidate.valid && (!committed.valid || !sameDecimal(candidate.value, committed.value));
  const invalidExternal = !!invalid || ariaInvalid === true || ariaInvalid === 'true' || !!field?.invalid;
  const pending = awaiting(result);
  // Never submit a draft that the application hasn't accepted, even if it parses.
  const reported: DecimalValidation = !result.valid ? result
    : pending ? uncommitted
    : invalidExternal ? { valid: false, reason: 'external', message: 'Confira o valor informado.' }
    : controlled && committed.valid ? committed : result;
  const errorMessage = reported.valid ? '' : reported.message;
  const showError = !disabled && !reported.valid && reported.reason !== 'external' && (touched || current != null || draft !== null);
  const mergedDescribedBy = [describedBy, showError ? errorId : null].filter(Boolean).join(' ') || undefined;
  const resultKey = reported.valid ? `ok:${reported.value ?? ''}` : `${reported.reason}:${reported.message}`;
  const resultRef = useRef(reported);
  resultRef.current = reported;
  useEffect(() => { callback.current?.(resultRef.current); }, [resultKey]);
  useEffect(() => { input.current?.setCustomValidity(disabled || readOnly ? '' : errorMessage); }, [errorMessage, resultKey, disabled, readOnly]);

  const assignRef = useCallback((node: HTMLInputElement | null) => {
    input.current = node;
    if (typeof inputRef === 'function') inputRef(node);
    else if (inputRef) inputRef.current = node;
  }, [inputRef]);

  function emit(next: DecimalValue) {
    lastEmitted.current = next;
    if (!controlled) setInternal(next);
    onValueChange?.(next);
  }

  function nextValue(direction: 1 | -1) {
    return stepper && !disabled && !readOnly && !invalidExternal && reported.valid && reported.value !== null
      ? stepDecimal(reported.value, stepper.step, direction, options) : null;
  }
  const lower = nextValue(-1), upper = nextValue(1);
  function changeStep(next: string | null, direction?: 1 | -1) {
    if (next === null) return;
    // The button may become disabled at a limit. Preserve a meaningful keyboard focus.
    if (direction && stepper && stepDecimal(next, stepper.step, direction, options) === null) input.current?.focus();
    setTouched(true);
    setDraft(controlled ? formatDecimal(next, { grouping: false, minimumFractionDigits }) : null);
    emit(next);
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (stepper && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const next = e.key === 'ArrowUp' ? upper : lower;
      if (next !== null) { e.preventDefault(); changeStep(next); }
    }
  };
  const text = draft ?? formatDecimal(result.valid ? result.value : current, { grouping: !focused, minimumFractionDigits });
  const control = (
    <Input
      {...props}
      id={id}
      ref={assignRef}
      required={required}
      type="text"
      inputMode={precision === 0 && !allowNegative ? 'numeric' : 'decimal'}
      autoComplete={props.autoComplete ?? 'off'}
      disabled={disabled}
      readOnly={readOnly}
      value={text}
      invalid={invalidExternal || showError}
      aria-describedby={mergedDescribedBy}
      aria-keyshortcuts={stepper ? 'ArrowUp ArrowDown' : props['aria-keyshortcuts']}
      onFocus={(e) => { setFocused(true); onFocus?.(e); }}
      onBlur={(e) => {
        setFocused(false);
        setTouched(true);
        if (result.valid && !pending) setDraft(null);
        onBlur?.(e);
      }}
      onKeyDown={handleKey}
      onInvalid={(e) => { setTouched(true); onInvalid?.(e); }}
      onChange={(e) => {
        const nextText = e.currentTarget.value;
        const parsed = parseDecimalInput(nextText, options);
        setTouched(true);
        setDraft(nextText);
        e.currentTarget.setCustomValidity(!parsed.valid ? parsed.message : awaiting(parsed) ? uncommitted.message : invalidExternal ? 'Confira o valor informado.' : '');
        if (parsed.valid) emit(parsed.value);
      }}
    />
  );
  return (
    <div className={cn('ui-decimal', className)}>
      {stepper ? (
        <div className="ui-quantity">
          <Button variant="secondary" className="ui-quantity__button" aria-label={stepper.decrementLabel} disabled={lower === null} onClick={() => changeStep(lower, -1)}>−</Button>
          <div className="ui-quantity__input">{control}</div>
          <Button variant="secondary" className="ui-quantity__button" aria-label={stepper.incrementLabel} disabled={upper === null} onClick={() => changeStep(upper, 1)}>+</Button>
        </div>
      ) : control}
      {name && <input type="hidden" form={props.form} name={name} value={reported.valid ? reported.value ?? '' : ''} disabled={disabled || !reported.valid} />}
      {showError && <p className="ui-field__error" id={errorId} role="alert">{!reported.valid && reported.message}</p>}
    </div>
  );
}

/** Exact decimal text, with native form validation and canonical named submission. */
export const DecimalInput = forwardRef<HTMLInputElement, DecimalInputProps>(function DecimalInput(props, ref) {
  return <NumericField {...props} inputRef={ref} />;
});

/** Brazilian reais as an exact decimal string (not cents). CurrencyInput remains the integer-cent API. */
export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(function MoneyInput({ prefix = 'R$', ...props }, ref) {
  return <NumericField {...props} prefix={prefix} precision={2} minimumFractionDigits={2} allowCurrencyPrefix inputRef={ref} />;
});

/** A decimal textbox and two accessible buttons. Exact step; will neither clamp nor guess an empty/invalid value. */
export const QuantityStepper = forwardRef<HTMLInputElement, QuantityStepperProps>(function QuantityStepper({
  step = '1', min = '0', defaultValue, decrementLabel = 'Diminuir quantidade', incrementLabel = 'Aumentar quantidade', ...props
}, ref) {
  return <NumericField {...props} min={min} defaultValue={defaultValue === undefined ? min : defaultValue}
    stepper={{ step, decrementLabel, incrementLabel }} inputRef={ref} />;
});
