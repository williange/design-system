import { Slot } from '@radix-ui/react-slot';
import { forwardRef, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';

type Space = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16;
const space = (n?: Space) => (n == null ? undefined : `var(--ds-space-${n})`);

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  /** Largura máxima do conteúdo: `content` (padrão, 1200px; 1440 em 1920+; 1680 em 2560+), `narrow` (640, formulário/leitura),
   *  `wide` (1600, painéis), `prose` (68 caracteres) ou `full` (tela toda). Centraliza e põe a margem lateral fluida (16 a 64px). */
  width?: 'narrow' | 'content' | 'wide' | 'prose' | 'full';
  /** Sem margem lateral (ex.: dentro de algo que já tem). */
  flush?: boolean;
  /** Elemento (ex.: 'main', 'section'). Padrão div. */
  as?: ElementType;
  /** Usa o filho como elemento (Radix Slot). */
  asChild?: boolean;
}
/** Caixa central da página. Numa tela de 4K o conteúdo para na largura escolhida e fica centralizado. */
export const Container = forwardRef<HTMLElement, ContainerProps>(function Container({ width = 'content', flush, as: As = 'div', asChild, className, ...p }, ref) {
  const C = asChild ? Slot : As;
  return <C ref={ref} className={cn('ui-container', width !== 'content' && `ui-container--${width}`, flush && 'ui-container--flush', className)} {...p} />;
});

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  /** Espaço em cima e embaixo: `normal` (24 a 64px, fluido) ou `tight` (metade). */
  spacing?: 'normal' | 'tight';
  as?: ElementType;
}
/** Bloco da página com espaço vertical fluido. */
export const Section = forwardRef<HTMLElement, SectionProps>(function Section({ spacing = 'normal', as: As = 'section', className, ...p }, ref) {
  return <As ref={ref} className={cn('ui-section', spacing === 'tight' && 'ui-section--tight', className)} {...p} />;
});

export interface GridProps extends HTMLAttributes<HTMLElement> {
  /** Largura mínima de cada coluna (CSS). Padrão 16rem. Cabe quantas colunas der; no celular, uma. */
  min?: string;
  /** Máximo de colunas (ex.: 4 cards de número numa linha, mesmo num 4K). */
  maxColumns?: number;
  /** Espaço entre itens (escala de espaço). Padrão 4 (16px). */
  gap?: Space;
  as?: ElementType;
}
/** Grade que se ajusta sozinha à largura: 1 coluna no celular, várias no desktop, sem breakpoint na mão. */
export const Grid = forwardRef<HTMLElement, GridProps>(function Grid({ min, maxColumns, gap, as: As = 'div', className, style, ...p }, ref) {
  const vars = { '--ui-grid-min': min, '--ui-grid-cols': maxColumns, '--ui-grid-gap': space(gap) } as CSSProperties;
  return <As ref={ref} className={cn('ui-grid', className)} style={{ ...clean(vars), ...style }} {...p} />;
});

export interface StackProps extends HTMLAttributes<HTMLElement> {
  gap?: Space;
  as?: ElementType;
}
/** Itens um embaixo do outro com espaço igual. */
export const Stack = forwardRef<HTMLElement, StackProps>(function Stack({ gap, as: As = 'div', className, style, ...p }, ref) {
  return <As ref={ref} className={cn('ui-stack', className)} style={{ ...clean({ '--ui-stack-gap': space(gap) } as CSSProperties), ...style }} {...p} />;
});

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  /** Botões à direita; no celular descem pra baixo do título e ocupam a largura. */
  actions?: ReactNode;
  /** Nível do título. Padrão 1. */
  level?: 1 | 2;
}
/** Título da tela com ações. */
export function PageHeader({ title, eyebrow, description, actions, level = 1, className, ...p }: PageHeaderProps) {
  const H = level === 1 ? 'h1' : 'h2';
  return (
    <header className={cn('ui-page-head', className)} {...p}>
      <div className="ui-page-head__text">
        {eyebrow && <span className="ui-page-head__eyebrow">{eyebrow}</span>}
        <H className="ui-page-head__title">{title}</H>
        {description && <p className="ui-page-head__desc">{description}</p>}
      </div>
      {actions && <div className="ui-page-head__actions">{actions}</div>}
    </header>
  );
}

function clean(o: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== '')) as CSSProperties;
}
