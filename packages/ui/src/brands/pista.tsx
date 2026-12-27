import type { SVGProps } from 'react';

// Marca e pictogramas do Pista (app de estudo da prova da ANAC), tirados da direção de identidade "A · Pista".
// Os ícones usam currentColor (traço 2,25, pontas retas); a marca tem as cores fixas da identidade.
type P = SVGProps<SVGSVGElement>;
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.25, strokeLinecap: 'square', strokeLinejoin: 'miter', 'aria-hidden': true } as const;

/** Quadrado amarelo com a seta (mesma nos dois modos). Passe `title` pra ficar visível ao leitor de tela. */
export function PistaMark({ title, size = 28, ...p }: P & { title?: string; size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} {...p}>
      <rect width="48" height="48" rx="6" fill="#FFD21F" />
      <path d="M14 34L32 16M18 16h14v14" fill="none" stroke="#121417" strokeWidth="5.5" strokeLinecap="square" />
    </svg>
  );
}

/** Marca + nome PISTA em Archivo condensado (largura do token --ds-type-title-stretch). */
export function PistaLogo({ size = 28, wordmark = true, className }: { size?: number; wordmark?: boolean; className?: string }) {
  return (
    <span className={['ui-brand-logo', className].filter(Boolean).join(' ')} role="img" aria-label="Pista">
      <PistaMark size={size} />
      {wordmark && <span className="ui-brand-logo__word" aria-hidden="true" style={{ fontSize: size * 0.72 }}>PISTA</span>}
    </span>
  );
}

export const HomeIcon = (p: P) => <svg {...base} {...p}><path d="M3 11l9-7 9 7v9H15v-6H9v6H3z" /></svg>;
export const ExamIcon = (p: P) => <svg {...base} {...p}><path d="M6 4h12v17H6z" /><path d="M9 3h6v3H9z" /><path d="M9 13l2 2 4-4" /></svg>;
export const RoutesIcon = (p: P) => <svg {...base} {...p}><circle cx="6" cy="5" r="2.5" /><circle cx="6" cy="19" r="2.5" /><circle cx="18" cy="7" r="2.5" /><path d="M6 7.5v9" /><path d="M18 9.5c0 4-6 3.5-11 7.5" /></svg>;
export const HeadphonesIcon = (p: P) => <svg {...base} {...p}><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><path d="M3 14h4v6H3z" /><path d="M17 14h4v6h-4z" /></svg>;
export const CalendarIcon = (p: P) => <svg {...base} {...p}><path d="M3 5h18v16H3z" /><path d="M3 10h18" /><path d="M8 3v4" /><path d="M16 3v4" /></svg>;
export const TimerIcon = (p: P) => <svg {...base} {...p}><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5" /><path d="M9 2h6" /></svg>;
export const SourceFlagIcon = (p: P) => <svg {...base} {...p}><path d="M5 21V4" /><path d="M5 4h12l-2.5 4 2.5 4H5" /></svg>;
/** Avião na horizontal (rota do cartão de embarque). Preenchido. */
export const PlaneIcon = (p: P) => <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden {...p}><path fill="currentColor" transform="rotate(90 12 12)" d="M21.5 15.5v-2L13 8.5V3a1.5 1.5 0 0 0-3 0v5.5L1.5 13.5v2l8.5-2.5V18l-2.5 2v1.5l4-1 4 1V20L13 18v-5z" /></svg>;
// Os cinco abaixo seguem o mesmo traço, mas foram desenhados aqui (não estavam na direção de identidade).
export const BookIcon = (p: P) => <svg {...base} {...p}><path d="M4 4h7v16H4z" /><path d="M13 4h7v16h-7z" /></svg>;
export const ChartIcon = (p: P) => <svg {...base} {...p}><path d="M4 20V4" /><path d="M4 20h16" /><path d="M8 16v-5" /><path d="M13 16V8" /><path d="M18 16v-3" /></svg>;
export const SpeakerIcon = (p: P) => <svg {...base} {...p}><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16.5 9a4 4 0 0 1 0 6" /><path d="M19 6.5a7.5 7.5 0 0 1 0 11" /></svg>;
export const SettingsIcon = (p: P) => <svg {...base} {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></svg>;
export const TicketIcon = (p: P) => <svg {...base} {...p}><path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z" /><path d="M15 6v12" strokeDasharray="2 2" /></svg>;

/** Os 13 pictogramas por nome (pra montar NavBar e listas). */
export const pistaIcons = { home: HomeIcon, exam: ExamIcon, routes: RoutesIcon, english: HeadphonesIcon, plan: CalendarIcon, timer: TimerIcon, source: SourceFlagIcon, plane: PlaneIcon, book: BookIcon, chart: ChartIcon, speaker: SpeakerIcon, settings: SettingsIcon, ticket: TicketIcon };
