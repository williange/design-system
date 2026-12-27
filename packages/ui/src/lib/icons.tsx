import type { SVGProps } from 'react';

// Ícones mínimos em traço, cor = currentColor. Sem lib de ícones pra não impor uma aos apps.
const base = { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;
type P = SVGProps<SVGSVGElement>;
export const CheckIcon = (p: P) => <svg {...base} {...p}><path d="M3.5 8.5l3 3 6-7" /></svg>;
export const ChevronDownIcon = (p: P) => <svg {...base} {...p}><path d="M4 6l4 4 4-4" /></svg>;
export const ChevronUpIcon = (p: P) => <svg {...base} {...p}><path d="M4 10l4-4 4 4" /></svg>;
export const XIcon = (p: P) => <svg {...base} {...p}><path d="M4 4l8 8M12 4l-8 8" /></svg>;
export const ArrowUpIcon = (p: P) => <svg {...base} {...p}><path d="M8 13V3M4 7l4-4 4 4" /></svg>;
export const ArrowDownIcon = (p: P) => <svg {...base} {...p}><path d="M8 3v10M4 9l4 4 4-4" /></svg>;
export const MinusIcon = (p: P) => <svg {...base} {...p}><path d="M3.5 8h9" /></svg>;
export const ClockIcon = (p: P) => <svg {...base} {...p}><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3l2 1.5" /></svg>;
export const AlertIcon = (p: P) => <svg {...base} {...p}><path d="M8 2.5l6 11H2l6-11z" /><path d="M8 7v2.5M8 11.5v.01" /></svg>;
export const InfoIcon = (p: P) => <svg {...base} {...p}><circle cx="8" cy="8" r="5.5" /><path d="M8 7.5v3M8 5.5v.01" /></svg>;
export const InboxIcon = (p: P) => <svg {...base} width={24} height={24} {...p}><path d="M2.5 9.5l2-5h7l2 5v3.5h-11z" /><path d="M2.5 9.5h3l1 1.5h3l1-1.5h3" /></svg>;
