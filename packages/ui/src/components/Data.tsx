import { useCallback, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { formatBRL, formatNumber, formatPercent } from '../lib/format';
import { MonitorIcon, MoonIcon, PlayIcon, PlusIcon, StopIcon, SunIcon, TrashIcon } from '../lib/icons';
import { Button } from './Button';
import { CurrencyInput, ToggleGroup } from './Forms';
import { Select } from './Select';

type Tone = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'primary' | 'accent' | 'ink';
const SEQ: Tone[] = ['chart-1', 'chart-2', 'chart-3', 'chart-4'];
const cv = (t: Tone) => `var(--ds-color-${t})`;
const pct = (r: number) => formatPercent(r).replace('+', '');

/* ---------------------------------------------------------------- ShareBar */

export interface ShareItem { name: string; value: number; /** Texto no lugar do valor formatado. */ text?: ReactNode; color?: Tone }
export interface ShareBarProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  items: ShareItem[];
  format?: (v: number) => string;
  /** Esconde a legenda (a barra continua com nome acessível). */
  hideLegend?: boolean;
}
/** Partes de um total numa barra só (ex.: "Para onde foi o dinheiro"). Sem Recharts. Até 4 partes + "Outros". */
export function ShareBar({ label, items, format = formatBRL, hideLegend, className, ...p }: ShareBarProps) {
  const total = items.reduce((s, i) => s + Math.max(0, i.value), 0) || 1;
  const color = (it: ShareItem, i: number) => cv(it.color ?? SEQ[i % SEQ.length]!);
  return (
    <figure className={cn('ui-share', className)} {...p}>
      <figcaption className="ui-share__label">{label}</figcaption>
      <div className="ui-share__bar" aria-hidden="true">
        {items.map((it, i) => <span key={it.name} className="ui-share__seg" style={{ flexGrow: Math.max(0, it.value), background: color(it, i) }} />)}
      </div>
      <ul className={cn('ui-share__legend', hideLegend && 'ui-sr-only')}>
        {items.map((it, i) => (
          <li key={it.name}>
            <span className="ui-chart__swatch" style={{ background: color(it, i) }} aria-hidden="true" />
            <span className="ui-share__name">{it.name}</span>
            <span className="ui-share__val">{it.text ?? format(it.value)}</span>
            <span className="ui-share__pct">{pct(it.value / total)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/* ---------------------------------------------------------------- BarList */

export interface BarListItem { label: ReactNode; value: number; /** Texto à direita; padrão: valor formatado. */ text?: ReactNode; tone?: Tone; hint?: ReactNode }
export interface BarListProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
  items: BarListItem[];
  /** Escala; padrão: o maior valor. */
  max?: number;
  /** Linha de referência em todas as barras (ex.: corte de 70%). */
  target?: { value: number; label: string };
  format?: (v: number) => string;
  /** Pinta abaixo da meta com warning e acima com success (só com target). */
  toneByTarget?: boolean;
}
/** Barras horizontais leves (sem Recharts): acerto por matéria, gasto por categoria, ranking. */
export function BarList({ title, description, items, max, target, format = formatNumber, toneByTarget, className, ...p }: BarListProps) {
  const top = max ?? Math.max(...items.map((i) => i.value), target?.value ?? 0, 1);
  return (
    <div className={cn('ui-barlist', className)} {...p}>
      {(title || description) && (
        <div className="ui-chart__head">
          {title && <span className="ui-chart__title">{title}</span>}
          {(description || target) && <span className="ui-chart__desc">{description ?? target?.label}</span>}
        </div>
      )}
      <ul className="ui-barlist__list">
        {items.map((it, i) => {
          const tone: Tone = it.tone ?? (toneByTarget && target ? (it.value >= target.value ? 'success' : 'warning') : 'primary');
          const below = target && it.value < target.value;
          return (
            <li key={i} className="ui-barlist__row">
              <span className="ui-barlist__label">{it.label}</span>
              <span className="ui-barlist__track" aria-hidden="true">
                <span className="ui-barlist__fill" style={{ width: `${Math.min(100, (it.value / top) * 100)}%`, background: cv(tone) }} />
                {target && <span className="ui-barlist__target" style={{ left: `${Math.min(100, (target.value / top) * 100)}%` }} />}
              </span>
              <span className="ui-barlist__val">
                {it.text ?? format(it.value)}
                {target && <span className="ui-sr-only">{below ? `, abaixo de ${target.label}` : `, atinge ${target.label}`}</span>}
              </span>
              {it.hint && <span className="ui-barlist__hint">{it.hint}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------- EditableTable */

export interface EditableColumn<R> {
  key: keyof R & string;
  header: string;
  /** `text`, `number`, `currency` (centavos, aceita 1.234,56), `select` ou `date`. */
  type?: 'text' | 'number' | 'currency' | 'select' | 'date';
  options?: { value: string; label: string }[];
  placeholder?: string;
  /** Largura (CSS), ex.: "8rem". */
  width?: string;
  required?: boolean;
}
export interface EditableTableProps<R extends { id: string }> {
  /** Título da tabela (caption) — também dá nome aos campos: "Valor, linha 2". */
  caption: ReactNode;
  columns: EditableColumn<R>[];
  rows: R[];
  onRowsChange: (rows: R[]) => void;
  /** Linha nova vazia (com id único). Sem ela, não há botão de adicionar. */
  newRow?: () => R;
  addLabel?: string;
  /** Mínimo de linhas (não deixa remover abaixo disso). */
  minRows?: number;
  /** Linha de total embaixo, por coluna. */
  footer?: Partial<Record<keyof R & string, ReactNode>>;
  /** `auto` (padrão): tabela quando cabe, um cartão por linha (campo com rótulo em cima) quando a caixa tem menos de 640px.
   *  `table`: sempre tabela, rola de lado. `stack`: sempre cartões. */
  layout?: 'auto' | 'table' | 'stack';
  className?: string;
}
/** Tabela de campos editáveis com adicionar e remover linhas (ex.: rendimentos, dependentes, bens). Controlada. */
export function EditableTable<R extends { id: string }>({ caption, columns, rows, onRowsChange, newRow, addLabel = 'Adicionar linha', minRows = 0, footer, layout = 'auto', className }: EditableTableProps<R>) {
  const capText = typeof caption === 'string' ? caption : 'Tabela';
  const set = (i: number, key: keyof R, v: unknown) => onRowsChange(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  const add = () => newRow && onRowsChange([...rows, newRow()]);
  const remove = (i: number) => onRowsChange(rows.filter((_, j) => j !== i));
  // Papéis explícitos: a semântica de tabela continua quando o CSS empilha as células.
  const rl = layout === 'table' ? {} : { table: { role: 'table' }, rg: { role: 'rowgroup' }, row: { role: 'row' }, ch: { role: 'columnheader' }, rh: { role: 'rowheader' }, cell: { role: 'cell' } } as const;
  return (
    <div className={cn('ui-etable', className)}>
      <div className="ui-table-wrap" tabIndex={0} role="region" aria-label={capText}>
        <table className={cn('ui-table', 'ui-etable__table', layout !== 'table' && `ui-etable--${layout}`)} {...rl.table}>
          <caption className="ui-table__caption">{caption}</caption>
          <thead {...rl.rg}>
            <tr {...rl.row}>
              {columns.map((c) => <th key={c.key} scope="col" {...rl.ch} style={{ width: c.width }} className={c.type === 'currency' || c.type === 'number' ? 'ui-num' : undefined}>{c.header}{c.required && <span className="ui-label__req" aria-hidden="true"> *</span>}</th>)}
              <th scope="col" className="ui-etable__actions" {...rl.ch}><span className="ui-sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody {...rl.rg}>
            {rows.length === 0 && <tr {...rl.row}><td colSpan={columns.length + 1} className="ui-etable__empty" {...rl.cell}>Nenhuma linha ainda.</td></tr>}
            {rows.map((r, i) => (
              <tr key={r.id} {...rl.row}>
                {columns.map((c) => {
                  const name = `${c.header}, linha ${i + 1}`;
                  const v = r[c.key] as unknown;
                  return (
                    <td key={c.key} data-label={c.header} {...rl.cell}>
                      {c.type === 'currency' ? (
                        <CurrencyInput aria-label={name} value={(v as number | null) ?? null} onValueChange={(x) => set(i, c.key, x)} required={c.required} />
                      ) : c.type === 'select' ? (
                        <Select aria-label={name} options={c.options ?? []} value={(v as string) ?? ''} onValueChange={(x) => set(i, c.key, x)} placeholder={c.placeholder ?? 'Escolha'} />
                      ) : (
                        <input className="ui-input" aria-label={name} type={c.type === 'number' ? 'number' : c.type === 'date' ? 'date' : 'text'}
                          inputMode={c.type === 'number' ? 'decimal' : undefined} placeholder={c.placeholder} required={c.required}
                          value={(v as string | number | undefined) ?? ''}
                          onChange={(e) => set(i, c.key, c.type === 'number' ? (e.target.value === '' ? null : Number(e.target.value)) : e.target.value)} />
                      )}
                    </td>
                  );
                })}
                <td className="ui-etable__actions" {...rl.cell}>
                  <button type="button" className="ui-icon-btn" aria-label={`Remover linha ${i + 1}`} disabled={rows.length <= minRows} onClick={() => remove(i)}><TrashIcon /></button>
                </td>
              </tr>
            ))}
          </tbody>
          {footer && (
            <tfoot {...rl.rg}>
              <tr {...rl.row}>{columns.map((c, j) => (j === 0 && footer[c.key] == null ? <th key={c.key} scope="row" {...rl.rh}>Total</th> : footer[c.key] == null ? <td key={c.key} {...rl.cell} /> : <td key={c.key} data-label={c.header} className={c.type === 'currency' || c.type === 'number' ? 'ui-num' : undefined} {...rl.cell}>{footer[c.key]}</td>))}<td {...rl.cell} /></tr>
            </tfoot>
          )}
        </table>
      </div>
      {newRow && <Button variant="secondary" size="sm" onClick={add} className="ui-etable__add"><PlusIcon aria-hidden="true" /> {addLabel}</Button>}
    </div>
  );
}

/* ---------------------------------------------------------------- TicketCard */

export interface TicketCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Linha pequena em caixa alta (ex.: "Cartão de embarque"). */
  eyebrow?: ReactNode;
  /** Selo à direita do eyebrow (ex.: "Banca"). */
  tag?: ReactNode;
  /** Rota: origem e destino em letras grandes, com o ícone no meio. */
  from?: ReactNode;
  to?: ReactNode;
  routeIcon?: ReactNode;
  /** Destaque (ex.: "Faltam 42 dias"). */
  title: ReactNode;
  /** Linha de apoio. */
  meta?: ReactNode;
  /** Canhoto à direita, texto na vertical. */
  stub?: ReactNode;
  /** Ações embaixo (ex.: Button variant="inverse"). */
  actions?: ReactNode;
}
/** Cartão com o degradê do tema e canhoto picotado (ex.: contagem pra prova no Pista). Texto em on-gradient. */
export function TicketCard({ eyebrow, tag, from, to, routeIcon, title, meta, stub, actions, className, ...p }: TicketCardProps) {
  return (
    <article className={cn('ui-ticket', className)} {...p}>
      <div className="ui-ticket__main">
        {(eyebrow || tag) && <div className="ui-ticket__top"><span className="ui-ticket__eyebrow">{eyebrow}</span>{tag && <span className="ui-ticket__tag">{tag}</span>}</div>}
        {(from || to) && (
          <div className="ui-ticket__route">
            <span className="ui-ticket__code">{from}</span>
            <span className="ui-ticket__dash" aria-hidden="true" />
            {routeIcon && <span className="ui-ticket__plane" aria-hidden="true">{routeIcon}</span>}
            <span className="ui-ticket__dash" aria-hidden="true" />
            <span className="ui-ticket__code">{to}</span>
          </div>
        )}
        <p className="ui-ticket__title">{title}</p>
        {meta && <p className="ui-ticket__meta">{meta}</p>}
        {actions && <div className="ui-ticket__actions">{actions}</div>}
      </div>
      {stub && <div className="ui-ticket__stub"><span>{stub}</span></div>}
    </article>
  );
}

/* ---------------------------------------------------------------- Countdown */

export interface UseCountdown { remaining: number; running: boolean; start: () => void; pause: () => void; reset: (s?: number) => void }
/** Cronômetro regressivo em segundos. Chama onEnd uma vez ao chegar a zero. */
export function useCountdown(seconds: number, { autoStart = false, onEnd }: { autoStart?: boolean; onEnd?: () => void } = {}): UseCountdown {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(autoStart);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  useEffect(() => {
    if (!running) return;
    const t0 = Date.now(); const r0 = remaining;
    const id = setInterval(() => {
      const r = Math.max(0, r0 - Math.floor((Date.now() - t0) / 1000));
      setRemaining(r);
      if (r === 0) { clearInterval(id); setRunning(false); endRef.current?.(); }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return {
    remaining, running,
    start: useCallback(() => setRunning(true), []),
    pause: useCallback(() => setRunning(false), []),
    reset: useCallback((s?: number) => { setRunning(false); setRemaining(s ?? seconds); }, [seconds]),
  };
}
/** "mm:ss" ou "h:mm:ss". */
export const formatClock = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  const p2 = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${p2(m)}:${p2(x)}` : `${p2(m)}:${p2(x)}`;
};
/** Dias inteiros até uma data 'AAAA-MM-DD' (0 no dia; negativo depois). */
export const daysUntil = (date: string, from: Date = new Date()) => {
  const [y, mo, d] = date.split('-').map(Number);
  const a = Date.UTC(y!, mo! - 1, d!);
  const b = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((a - b) / 86400000);
};
export interface CountdownProps extends HTMLAttributes<HTMLDivElement> {
  /** Segundos que faltam (venha de useCountdown). */
  remaining: number;
  /** Rótulo visível (ex.: "Tempo da prova"). */
  label?: ReactNode;
  /** Abaixo disso (s), fica em warning e avisa o leitor de tela uma vez. */
  warnAt?: number;
  /** Total, pra barra fina embaixo. */
  total?: number;
}
/** Relógio regressivo (role="timer"). Só anuncia ao cruzar warnAt e no zero, pra não falar a cada segundo. */
export function Countdown({ remaining, label, warnAt = 300, total, className, ...p }: CountdownProps) {
  const warn = remaining <= warnAt && remaining > 0;
  const [said, setSaid] = useState('');
  const once = useRef({ warn: false, end: false });
  useEffect(() => {
    if (warn && !once.current.warn) { once.current.warn = true; setSaid(`Faltam ${Math.ceil(remaining / 60)} minutos`); }
    if (remaining === 0 && !once.current.end) { once.current.end = true; setSaid('Tempo esgotado'); }
    if (remaining > warnAt) once.current = { warn: false, end: false };
  }, [warn, remaining, warnAt]);
  return (
    <div className={cn('ui-countdown', warn && 'ui-countdown--warn', remaining === 0 && 'ui-countdown--end', className)} {...p}>
      {label && <span className="ui-countdown__label">{label}</span>}
      <span role="timer" aria-live="off" className="ui-countdown__clock">{formatClock(remaining)}</span>
      {total != null && total > 0 && <span className="ui-countdown__bar" aria-hidden="true"><span style={{ width: `${(remaining / total) * 100}%` }} /></span>}
      <span className="ui-sr-only" aria-live="assertive">{said}</span>
    </div>
  );
}

/* ---------------------------------------------------------------- SpeechPlayer */

export interface SpeechPlayerProps extends HTMLAttributes<HTMLDivElement> {
  /** Frase que será lida em voz alta. */
  text: string;
  /** Idioma da voz (BCP 47). Padrão en-US. */
  lang?: string;
  /** Tradução ou nota embaixo. */
  translation?: ReactNode;
  /** Oferece o botão "Devagar" (0,7×). */
  slow?: boolean;
  /** Esconde a frase (exercício de ouvir). */
  hideText?: boolean;
}
/** Frase com botão de ouvir (Web Speech API, no próprio navegador). Sem suporte, avisa e mostra só o texto. */
export function SpeechPlayer({ text, lang = 'en-US', translation, slow = true, hideText, className, ...p }: SpeechPlayerProps) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);
  useEffect(() => { setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window); return () => { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); }; }, []);
  const speak = (rate: number) => {
    const s = window.speechSynthesis; s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = rate;
    const v = s.getVoices().find((x) => x.lang === lang) ?? s.getVoices().find((x) => x.lang.startsWith(lang.split('-')[0]!));
    if (v) u.voice = v;
    u.onend = () => setSpeaking(false); u.onerror = () => setSpeaking(false);
    setSpeaking(true); s.speak(u);
  };
  const stop = () => { window.speechSynthesis.cancel(); setSpeaking(false); };
  return (
    <div className={cn('ui-speech', className)} {...p}>
      {!hideText && <p className="ui-speech__text" lang={lang}>{text}</p>}
      {translation && <p className="ui-speech__translation">{translation}</p>}
      {supported ? (
        <div className="ui-speech__actions">
          {speaking
            ? <Button size="sm" variant="secondary" onClick={stop}><StopIcon aria-hidden="true" /> Parar</Button>
            : <Button size="sm" onClick={() => speak(1)}><PlayIcon aria-hidden="true" /> Ouvir</Button>}
          {slow && !speaking && <Button size="sm" variant="ghost" onClick={() => speak(0.7)}>Devagar</Button>}
        </div>
      ) : <p className="ui-speech__unsupported">Este navegador não lê em voz alta.</p>}
    </div>
  );
}

/* ---------------------------------------------------------------- Tema: auto / claro / escuro */

export type ColorMode = 'auto' | 'light' | 'dark';
const KEY = 'ds-color-mode';
const apply = (m: ColorMode) => {
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  if (m === 'auto') delete el.dataset.theme; else el.dataset.theme = m;
};
/** Lê e grava a preferência (localStorage) e aplica data-theme no <html>. "auto" segue o sistema. */
export function useColorMode(storageKey = KEY): [ColorMode, (m: ColorMode) => void] {
  const [mode, setMode] = useState<ColorMode>('auto');
  useEffect(() => {
    let m: ColorMode = 'auto';
    try { const s = localStorage.getItem(storageKey); if (s === 'light' || s === 'dark') m = s; } catch { /* sem storage */ }
    setMode(m);
  }, [storageKey]);
  const set = useCallback((m: ColorMode) => {
    setMode(m); apply(m);
    try { if (m === 'auto') localStorage.removeItem(storageKey); else localStorage.setItem(storageKey, m); } catch { /* sem storage */ }
  }, [storageKey]);
  return [mode, set];
}
/** Script pra pôr inline no <head> (antes do CSS) e evitar o piscar do tema errado ao carregar. */
export const colorModeScript = (storageKey = KEY) =>
  `try{var m=localStorage.getItem(${JSON.stringify(storageKey)});if(m==='light'||m==='dark')document.documentElement.dataset.theme=m}catch(e){}`;

export interface ColorModeToggleProps { storageKey?: string; className?: string; size?: 'sm' | 'md'; /** Só ícones (rótulos ficam pro leitor de tela). */ iconOnly?: boolean }
/** Troca de tema com 3 opções: Auto, Claro, Escuro. */
export function ColorModeToggle({ storageKey, className, size = 'sm', iconOnly }: ColorModeToggleProps) {
  const [mode, setMode] = useColorMode(storageKey);
  const lbl = (t: string) => (iconOnly ? <span className="ui-sr-only">{t}</span> : t);
  return (
    <ToggleGroup type="single" aria-label="Tema" size={size} className={className} value={mode} onValueChange={(v) => v && setMode(v as ColorMode)}
      options={[
        { value: 'auto', label: lbl('Auto'), icon: <MonitorIcon /> },
        { value: 'light', label: lbl('Claro'), icon: <SunIcon /> },
        { value: 'dark', label: lbl('Escuro'), icon: <MoonIcon /> },
      ]} />
  );
}

