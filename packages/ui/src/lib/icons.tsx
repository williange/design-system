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
export const ChevronRightIcon = (p: P) => <svg {...base} {...p}><path d="M6 4l4 4-4 4" /></svg>;
export const PlusIcon = (p: P) => <svg {...base} {...p}><path d="M8 3v10M3 8h10" /></svg>;
export const TrashIcon = (p: P) => <svg {...base} {...p}><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" /></svg>;
export const CopyIcon = (p: P) => <svg {...base} {...p}><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" /></svg>;
export const UploadIcon = (p: P) => <svg {...base} width={24} height={24} {...p}><path d="M8 10.5V3M5 6l3-3 3 3" /><path d="M2.5 10.5v2h11v-2" /></svg>;
export const FileIcon = (p: P) => <svg {...base} {...p}><path d="M4 2h5l3 3v9H4z" /><path d="M9 2v3h3" /></svg>;
export const PlayIcon = (p: P) => <svg {...base} {...p}><path d="M5 3.5l7 4.5-7 4.5z" /></svg>;
export const StopIcon = (p: P) => <svg {...base} {...p}><rect x="4" y="4" width="8" height="8" rx="1" /></svg>;
export const SunIcon = (p: P) => <svg {...base} {...p}><circle cx="8" cy="8" r="2.75" /><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" /></svg>;
export const MoonIcon = (p: P) => <svg {...base} {...p}><path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5z" /></svg>;
export const MonitorIcon = (p: P) => <svg {...base} {...p}><rect x="2" y="3" width="12" height="8" rx="1" /><path d="M6 14h4M8 11v3" /></svg>;
export const FlagIcon = (p: P) => <svg {...base} {...p}><path d="M4 14V2.5M4 3h7.5l-1.5 2.5L11.5 8H4" /></svg>;
export const LinkIcon = (p: P) => <svg {...base} {...p}><path d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.5.5M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.5-.5" /></svg>;
