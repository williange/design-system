import * as RG from '@radix-ui/react-radio-group';
import * as SL from '@radix-ui/react-slider';
import * as TG from '@radix-ui/react-toggle-group';
import { forwardRef, useEffect, useId, useRef, useState, type ChangeEvent, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cn } from '../lib/cn';
import { useScrollEdges } from '../lib/responsive';
import { formatCentsInput, parseBRL } from '../lib/money';
import { CheckIcon, FileIcon, UploadIcon, XIcon } from '../lib/icons';
import { Checkbox } from './Checkbox';
import { useFieldControlProps } from './Field';
import { Input, type InputProps } from './Input';

const uid = (auto: string, p: string) => `${p}${auto.replace(/:/g, '')}`;

/* ---------------------------------------------------------------- Textarea */

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  /** Mostra "12/280" quando há maxLength. */
  showCount?: boolean;
  /** Cresce com o texto até maxRows. */
  autoGrow?: boolean;
}
/** Caixa de texto de várias linhas. Dentro de <Field>, herda id e aria-*. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, invalid, showCount, autoGrow, id, required, rows = 4, 'aria-describedby': db, 'aria-invalid': ai, onChange, ...props },
  ref,
) {
  const auto = useId();
  const aria = useFieldControlProps({ id, required, 'aria-describedby': db, 'aria-invalid': invalid || ai });
  const cid = aria.id ?? uid(auto, 't');
  const countId = `${cid}-count`;
  const [len, setLen] = useState(String(props.value ?? props.defaultValue ?? '').length);
  const inner = useRef<HTMLTextAreaElement | null>(null);
  const grow = (el: HTMLTextAreaElement | null) => { if (autoGrow && el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; } };
  useEffect(() => { setLen(String(props.value ?? inner.current?.value ?? '').length); grow(inner.current); }, [props.value]);
  const describedBy = [aria['aria-describedby'], showCount && props.maxLength ? countId : null].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cn('ui-textarea-wrap', className)}>
      <textarea
        ref={(el) => { inner.current = el; if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; }}
        className="ui-input ui-textarea"
        rows={rows}
        {...aria}
        id={cid}
        aria-describedby={describedBy}
        onChange={(e) => { setLen(e.target.value.length); grow(e.target); onChange?.(e); }}
        {...props}
      />
      {showCount && props.maxLength && <span id={countId} className="ui-textarea__count" aria-live="polite">{len}/{props.maxLength}</span>}
    </div>
  );
});

/* ---------------------------------------------------------------- CurrencyInput */

export interface CurrencyInputProps extends Omit<InputProps, 'value' | 'defaultValue' | 'onChange' | 'type'> {
  /** Valor em centavos; null = vazio. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (cents: number | null) => void;
  allowNegative?: boolean;
}
/**
 * Campo de reais. Aceita "1.234,56", "1234,56" ou "1234.56"; devolve centavos (inteiro) em onValueChange
 * e reescreve no formato pt-BR ao sair do campo. Valor inválido fica aria-invalid até ser corrigido.
 */
export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(function CurrencyInput(
  { value, defaultValue, onValueChange, allowNegative = false, prefix = 'R$', invalid, onBlur, onFocus, ...props },
  ref,
) {
  const controlled = value !== undefined;
  const [text, setText] = useState(() => formatCentsInput(controlled ? value : defaultValue));
  const [bad, setBad] = useState(false);
  const focused = useRef(false);
  useEffect(() => { if (controlled && !focused.current) setText(formatCentsInput(value)); }, [value, controlled]);
  const handle = (e: ChangeEvent<HTMLInputElement>) => {
    const t = e.target.value;
    setText(t);
    const cents = t.trim() === '' ? null : parseBRL(t);
    const ok = t.trim() === '' || (cents != null && (allowNegative || cents >= 0));
    setBad(!ok);
    if (ok) onValueChange?.(cents);
  };
  return (
    <Input
      ref={ref}
      {...props}
      prefix={prefix}
      inputMode="decimal"
      autoComplete="off"
      value={text}
      invalid={invalid || bad}
      onChange={handle}
      onFocus={(e) => { focused.current = true; onFocus?.(e); }}
      onBlur={(e) => {
        focused.current = false;
        const c = parseBRL(text);
        if (!bad && c != null) setText(formatCentsInput(c));
        onBlur?.(e);
      }}
    />
  );
});

/* ---------------------------------------------------------------- CheckboxGroup */

export interface ChoiceOption { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean }
export interface CheckboxGroupProps {
  legend: ReactNode;
  description?: ReactNode;
  options: ChoiceOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  error?: ReactNode;
  /** Colunas a partir de 560 px de largura. */
  columns?: 1 | 2 | 3;
  className?: string;
}
/** Grupo de checkboxes com título (<fieldset>/<legend>). */
export function CheckboxGroup({ legend, description, options, value, defaultValue = [], onValueChange, error, columns = 1, className }: CheckboxGroupProps) {
  const auto = useId();
  const id = uid(auto, 'cg');
  const [inner, setInner] = useState(defaultValue);
  const cur = value ?? inner;
  const set = (v: string, on: boolean) => {
    const next = on ? [...cur, v] : cur.filter((x) => x !== v);
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  return (
    <fieldset className={cn('ui-fieldset', className)} aria-describedby={[description && `${id}-d`, error && `${id}-e`].filter(Boolean).join(' ') || undefined} aria-invalid={error ? true : undefined}>
      <legend className="ui-fieldset__legend">{legend}</legend>
      {description && <p id={`${id}-d`} className="ui-field__hint">{description}</p>}
      <div className="ui-fieldset__grid" data-cols={columns}>
        {options.map((o) => (
          <Checkbox key={o.value} label={o.label} description={o.description} disabled={o.disabled} checked={cur.includes(o.value)} onCheckedChange={(c) => set(o.value, c === true)} />
        ))}
      </div>
      {error && <p id={`${id}-e`} className="ui-field__error" role="alert">{error}</p>}
    </fieldset>
  );
}

/* ---------------------------------------------------------------- RadioGroup */

export interface RadioOption extends ChoiceOption {
  /** Marcador antes do texto (ex.: "A", "B"). */
  prefix?: ReactNode;
  /** Depois de responder: certa ou errada. Vem com ícone e palavra, não só cor. */
  status?: 'correct' | 'incorrect';
}
export interface RadioGroupProps extends Omit<RG.RadioGroupProps, 'children' | 'dir'> {
  options: RadioOption[];
  /** `list` (bolinha + texto) ou `card` (cada opção com cara de botão, ex.: alternativas de questão). */
  variant?: 'list' | 'card';
  /** Título visível do grupo; sem ele, passe aria-label. */
  legend?: ReactNode;
}
/** Escolha única. No `card`, a opção inteira é o alvo de toque. Setas mudam a escolha (Radix). */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup({ options, variant = 'list', legend, className, ...p }, ref) {
  const auto = useId();
  const id = uid(auto, 'rg');
  return (
    <div className={cn('ui-radio-wrap', className)}>
      {legend && <span id={`${id}-l`} className="ui-fieldset__legend">{legend}</span>}
      <RG.Root ref={ref} className={cn('ui-radio-group', `ui-radio-group--${variant}`)} aria-labelledby={legend ? `${id}-l` : undefined} {...p}>
        {options.map((o) => {
          const oid = `${id}-${o.value}`;
          return (
            <div key={o.value} className="ui-radio" data-status={o.status} data-disabled={o.disabled || undefined}>
              <RG.Item value={o.value} id={oid} disabled={o.disabled} className="ui-radio__control" aria-describedby={o.description || o.status ? `${oid}-d` : undefined}>
                {variant === 'list' ? <RG.Indicator className="ui-radio__dot" /> : <span className="ui-radio__prefix" aria-hidden="true">{o.prefix ?? <RG.Indicator className="ui-radio__check"><CheckIcon /></RG.Indicator>}</span>}
              </RG.Item>
              <label htmlFor={oid} className="ui-radio__label">
                {variant === 'list' && o.prefix && <span className="ui-radio__prefix-inline">{o.prefix} </span>}
                {o.label}
              </label>
              {(o.description || o.status) && (
                <p id={`${oid}-d`} className="ui-radio__desc">
                  {o.status && <span className={cn('ui-radio__status', `ui-radio__status--${o.status}`)}>{o.status === 'correct' ? <CheckIcon aria-hidden="true" /> : <XIcon aria-hidden="true" />}{o.status === 'correct' ? 'Certa' : 'Errada'}</span>}
                  {o.description}
                </p>
              )}
            </div>
          );
        })}
      </RG.Root>
    </div>
  );
});

/* ---------------------------------------------------------------- ToggleGroup / FilterChips */

export interface ToggleOption { value: string; label: ReactNode; icon?: ReactNode; /** Número ao lado (ex.: quantos itens). */ count?: number; disabled?: boolean }
interface ToggleBase {
  options: ToggleOption[];
  /** `segmented` (botões colados, ex.: Mês/Ano) ou `chips` (pílulas soltas, filtros). */
  variant?: 'segmented' | 'chips';
  'aria-label': string;
  /** Opção que limpa a escolha (ex.: "Todas"). Fica marcada quando nada está escolhido. */
  allOption?: ReactNode;
  size?: 'sm' | 'md';
  className?: string;
  disabled?: boolean;
}
export type ToggleGroupProps =
  | (ToggleBase & { type: 'single'; value?: string; defaultValue?: string; onValueChange?: (v: string) => void })
  | (ToggleBase & { type: 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?: (v: string[]) => void });

const ALL = '__all__';
/** Escolha de uma ou várias opções em botões (aria-pressed). Com `allOption`, "Todas" = nada filtrado. */
export function ToggleGroup(props: ToggleGroupProps) {
  const { options, variant = 'segmented', allOption, size = 'md', className, disabled } = props;
  const [innerS, setInnerS] = useState(props.type === 'single' ? (props.defaultValue ?? '') : '');
  const [innerM, setInnerM] = useState<string[]>(props.type === 'multiple' ? (props.defaultValue ?? []) : []);
  const items = (
    <>
      {allOption != null && <TG.Item value={ALL} className="ui-toggle">{allOption}</TG.Item>}
      {options.map((o) => (
        <TG.Item key={o.value} value={o.value} disabled={o.disabled} className="ui-toggle">
          {o.icon && <span className="ui-toggle__icon" aria-hidden="true">{o.icon}</span>}
          {o.label}
          {o.count != null && <span className="ui-toggle__count">{o.count}</span>}
        </TG.Item>
      ))}
    </>
  );
  const sc = useScrollEdges<HTMLDivElement>();
  const seg = variant === 'segmented';
  const cls = cn('ui-toggle-group', `ui-toggle-group--${variant}`, `ui-toggle-group--${size}`, seg && 'ui-scroll-x', className);
  if (props.type === 'single') {
    const cur = props.value ?? innerS;
    const v = cur === '' && allOption != null ? ALL : cur;
    return (
      <TG.Root ref={seg ? sc : undefined} type="single" className={cls} aria-label={props['aria-label']} disabled={disabled} value={v}
        onValueChange={(n) => {
          const next = n === ALL ? '' : n;
          if (n === '' && allOption == null) return; // single sem "Todas": não deixa desmarcar tudo
          if (props.value === undefined) setInnerS(next);
          props.onValueChange?.(next);
        }}>
        {items}
      </TG.Root>
    );
  }
  const cur = props.value ?? innerM;
  const v = cur.length === 0 && allOption != null ? [ALL] : cur;
  return (
    <TG.Root ref={seg ? sc : undefined} type="multiple" className={cls} aria-label={props['aria-label']} disabled={disabled} value={v}
      onValueChange={(n) => {
        const picked = n.includes(ALL) && !v.includes(ALL) ? [] : n.filter((x) => x !== ALL);
        if (props.value === undefined) setInnerM(picked);
        props.onValueChange?.(picked);
      }}>
      {items}
    </TG.Root>
  );
}

/** Filtros em pílulas: ToggleGroup com variant="chips", múltipla escolha e "Todos" por padrão. */
export function FilterChips(props: Omit<Extract<ToggleGroupProps, { type: 'multiple' }>, 'type' | 'variant'> & { allOption?: ReactNode }) {
  return <ToggleGroup {...props} type="multiple" variant="chips" allOption={'allOption' in props ? props.allOption : 'Todos'} />;
}

/* ---------------------------------------------------------------- Slider */

export interface SliderProps extends Omit<SL.SliderProps, 'value' | 'defaultValue' | 'onValueChange'> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  label: ReactNode;
  /** Mostra o valor ao lado do rótulo. */
  formatValue?: (v: number) => string;
  /** Texto embaixo nas pontas (ex.: "5 questões" e "60"). */
  minLabel?: ReactNode;
  maxLabel?: ReactNode;
}
/** Controle deslizante de um valor. Setas, PageUp/PageDown, Home/End (Radix). */
export function Slider({ value, defaultValue, onValueChange, label, formatValue = String, minLabel, maxLabel, min = 0, max = 100, step = 1, className, ...p }: SliderProps) {
  const auto = useId();
  const id = uid(auto, 's');
  const [inner, setInner] = useState(defaultValue ?? min);
  const cur = value ?? inner;
  return (
    <div className={cn('ui-slider', className)}>
      <div className="ui-slider__top">
        <span id={`${id}-l`} className="ui-label">{label}</span>
        <output className="ui-slider__value" aria-hidden="true">{formatValue(cur)}</output>
      </div>
      <SL.Root className="ui-slider__root" min={min} max={max} step={step} value={[cur]}
        onValueChange={([v]) => { if (value === undefined) setInner(v!); onValueChange?.(v!); }} {...p}>
        <SL.Track className="ui-slider__track"><SL.Range className="ui-slider__range" /></SL.Track>
        <SL.Thumb className="ui-slider__thumb" aria-labelledby={`${id}-l`} aria-valuetext={formatValue(cur)} />
      </SL.Root>
      {(minLabel || maxLabel) && <div className="ui-slider__ends" aria-hidden="true"><span>{minLabel}</span><span>{maxLabel}</span></div>}
    </div>
  );
}

/* ---------------------------------------------------------------- FileInput */

const kb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
export interface FileInputProps {
  name?: string;
  /** Ex.: "application/pdf,image/*". */
  accept?: string;
  multiple?: boolean;
  /** Tamanho máximo por arquivo, em bytes. */
  maxSize?: number;
  onFilesChange?: (files: File[]) => void;
  /** Texto do botão e da área. */
  label?: ReactNode;
  /** Ex.: "PDF ou foto, até 10 MB". */
  hint?: ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
}
/** Envio de arquivo: clique, teclado ou arrastar. Lista os escolhidos com tamanho e botão de tirar; recusa os grandes demais. */
export function FileInput({ name, accept, multiple, maxSize, onFilesChange, label = 'Escolher arquivo', hint, disabled, id, className }: FileInputProps) {
  const auto = useId();
  const aria = useFieldControlProps({ id });
  const cid = aria.id ?? uid(auto, 'file');
  const ref = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const take = (list: FileList | File[]) => {
    const arr = [...list];
    const big = maxSize ? arr.filter((f) => f.size > maxSize) : [];
    const ok = arr.filter((f) => !big.includes(f));
    setError(big.length ? `${big.map((f) => f.name).join(', ')}: passa de ${kb(maxSize!)}` : null);
    const next = multiple ? [...files, ...ok] : ok.slice(0, 1);
    setFiles(next);
    onFilesChange?.(next);
  };
  const remove = (i: number) => { const next = files.filter((_, j) => j !== i); setFiles(next); onFilesChange?.(next); if (ref.current) ref.current.value = ''; };
  return (
    <div className={cn('ui-file', className)} data-disabled={disabled || undefined}>
      <div
        className="ui-file__drop" data-drag={drag || undefined}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (!disabled && e.dataTransfer.files.length) take(e.dataTransfer.files); }}
        onClick={(e) => { if (e.target === e.currentTarget && !disabled) ref.current?.click(); }}
      >
        <UploadIcon aria-hidden="true" className="ui-file__icon" />
        <label htmlFor={cid} className="ui-btn ui-btn--secondary ui-btn--sm ui-file__btn">{label}</label>
        <span className="ui-file__or" aria-hidden="true">ou arraste aqui</span>
        {hint && <span className="ui-file__hint">{hint}</span>}
        <input ref={ref} id={cid} type="file" name={name} accept={accept} multiple={multiple} disabled={disabled} className="ui-sr-only"
          aria-describedby={aria['aria-describedby']} aria-invalid={error ? true : aria['aria-invalid']}
          onChange={(e) => e.target.files && take(e.target.files)} />
      </div>
      {error && <p className="ui-field__error" role="alert">{error}</p>}
      {files.length > 0 && (
        <ul className="ui-file__list" aria-label="Arquivos escolhidos">
          {files.map((f, i) => (
            <li key={f.name + i} className="ui-file__item">
              <FileIcon aria-hidden="true" />
              <span className="ui-file__name">{f.name}</span>
              <span className="ui-file__size">{kb(f.size)}</span>
              <button type="button" className="ui-icon-btn" onClick={() => remove(i)} aria-label={`Tirar ${f.name}`}><XIcon /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
