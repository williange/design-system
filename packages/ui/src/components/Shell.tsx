import * as D from '@radix-ui/react-dialog';
import * as T from '@radix-ui/react-tabs';
import { useState, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { MenuIcon, XIcon } from '../lib/icons';
import type { NavItem } from './Layout';

/* ---------------------------------------------------------------- Sidebar */

export interface SidebarSection {
  /** Título do grupo (ex.: "Casa", "Mídia"). Sem título, os itens ficam soltos. */
  title?: ReactNode;
  items: NavItem[];
}
export interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Grupos de links. Pra uma lista só, passe `[{ items }]`. */
  sections: SidebarSection[];
  /** Marca no topo do menu. */
  logo?: ReactNode;
  /** Rodapé (ex.: usuário, troca de tema). */
  footer?: ReactNode;
  current?: string | ((item: NavItem) => boolean);
  linkAs?: ElementType;
  label?: string;
  /** Chamado ao clicar num link (o MobileNav usa pra fechar a gaveta). */
  onNavigate?: () => void;
}
/** Menu lateral com grupos. Largura vem de --ds-size-sidebar. A tela atual leva aria-current="page". */
export function Sidebar({ sections, logo, footer, current, linkAs: L = 'a', label = 'Menu', onNavigate, className, ...p }: SidebarProps) {
  const isCur = (it: NavItem) => (typeof current === 'function' ? current(it) : current === it.href);
  return (
    <nav aria-label={label} className={cn('ui-sidebar', className)} {...p}>
      {logo && <div className="ui-sidebar__logo">{logo}</div>}
      <div className="ui-sidebar__body">
        {sections.map((s, i) => (
          <div key={i} className="ui-sidebar__section">
            {s.title && <div className="ui-sidebar__title">{s.title}</div>}
            <ul className="ui-sidebar__list">
              {s.items.map((it) => {
                const on = isCur(it);
                return (
                  <li key={it.href}>
                    <L href={it.href} className="ui-sidebar__link" aria-current={on ? 'page' : undefined} data-active={on || undefined} onClick={onNavigate}>
                      {it.icon && <span className="ui-sidebar__icon" aria-hidden="true">{it.icon}</span>}
                      <span className="ui-sidebar__label">{it.label}</span>
                      {it.badge != null && <span className="ui-nav__badge">{it.badge}</span>}
                    </L>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {footer && <div className="ui-sidebar__footer">{footer}</div>}
    </nav>
  );
}

/* ---------------------------------------------------------------- MobileNav */

export interface MobileNavProps {
  /** Conteúdo da gaveta. Normalmente <Sidebar />; recebe `close` pra fechar ao navegar. */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** Título da gaveta (lido pelo leitor de tela). */
  title?: string;
  /** Texto do botão (fica escondido, só o ícone aparece). */
  triggerLabel?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}
/** Botão de menu + gaveta lateral pro celular (Radix Dialog: foco preso, Esc fecha). */
export function MobileNav({ children, title = 'Menu', triggerLabel = 'Abrir menu', open, onOpenChange, className }: MobileNavProps) {
  const [inner, setInner] = useState(false);
  const isOpen = open ?? inner;
  const set = (v: boolean) => { if (open === undefined) setInner(v); onOpenChange?.(v); };
  const close = () => set(false);
  return (
    <D.Root open={isOpen} onOpenChange={set}>
      <D.Trigger className={cn('ui-icon-btn ui-mobilenav__trigger', className)} aria-label={triggerLabel}><MenuIcon /></D.Trigger>
      <D.Portal>
        <D.Overlay className="ui-dialog__overlay" />
        <D.Content className="ui-drawer" aria-describedby={undefined}>
          <D.Title className="ui-sr-only">{title}</D.Title>
          <D.Close className="ui-icon-btn ui-drawer__close" aria-label="Fechar menu"><XIcon /></D.Close>
          {typeof children === 'function' ? children(close) : children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

/* ---------------------------------------------------------------- AppShell */

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** Menu lateral fixo em telas largas (some abaixo de 1024px; use MobileNav ou NavBar bottom lá). */
  sidebar?: ReactNode;
  /** Barra do topo (AppHeader). */
  header?: ReactNode;
  /** Abas embaixo pro celular (NavBar variant="bottom"). Só aparecem abaixo de 1024px. */
  bottomNav?: ReactNode;
  /** Largura máxima do conteúdo. Padrão 1200px; `none` ocupa tudo. */
  maxWidth?: number | 'none';
}
/** Esqueleto de página: menu lateral + topo + conteúdo + abas do celular, sem o conteúdo passar por baixo das abas. */
export function AppShell({ sidebar, header, bottomNav, maxWidth = 1200, className, children, style, ...p }: AppShellProps) {
  return (
    <div className={cn('ui-shell', sidebar != null && 'ui-shell--sidebar', bottomNav != null && 'ui-shell--bottom', className)} style={style} {...p}>
      {sidebar && <aside className="ui-shell__side">{sidebar}</aside>}
      <div className="ui-shell__main">
        {header}
        <main className="ui-shell__content" style={{ maxWidth: maxWidth === 'none' ? 'none' : maxWidth } as CSSProperties}>{children}</main>
      </div>
      {bottomNav && <div className="ui-shell__bottom">{bottomNav}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- Hero */

export interface HeroProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  /** Linha acima do título (ex.: data, lugar). */
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  /** Foto de fundo. `alt` vazio se for só decoração. */
  image?: { src: string; alt: string; position?: string };
  /** Botões ou links. */
  actions?: ReactNode;
  /** Altura: `md` (~60vh), `lg` (~85vh) ou `full` (tela toda). */
  size?: 'md' | 'lg' | 'full';
  /** Alinhamento do texto. */
  align?: 'start' | 'center';
  /** Usa a fonte serif do tema no título. */
  serif?: boolean;
}
/** Abertura com foto: imagem cobrindo, véu pra garantir contraste e texto por cima. Sem foto, usa o degradê do tema. */
export function Hero({ title, eyebrow, subtitle, image, actions, size = 'lg', align = 'center', serif, className, children, ...p }: HeroProps) {
  return (
    <section className={cn('ui-hero', `ui-hero--${size}`, `ui-hero--${align}`, image ? 'ui-hero--photo' : 'ui-hero--plain', className)} {...p}>
      {image && <img className="ui-hero__img" src={image.src} alt={image.alt} style={{ objectPosition: image.position }} />}
      <div className="ui-hero__body">
        {eyebrow && <p className="ui-hero__eyebrow">{eyebrow}</p>}
        <h1 className={cn('ui-hero__title', serif && 'ui-hero__title--serif')}>{title}</h1>
        {subtitle && <p className="ui-hero__subtitle">{subtitle}</p>}
        {actions && <div className="ui-hero__actions">{actions}</div>}
        {children}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- BottomTabs */

export interface BottomTab {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  content: ReactNode;
}
export interface BottomTabsProps {
  tabs: BottomTab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  /** Nome das abas pro leitor de tela. */
  label?: string;
  /** Em telas largas (≥ 1024px) as abas sobem pro topo como pílulas (`top`, padrão) ou ficam embaixo (`bottom`). */
  desktop?: 'top' | 'bottom';
  className?: string;
}
/** Abas de conteúdo (sem trocar de página) com a barra fixa embaixo no celular, ícone sobre o texto. Teclado de abas do Radix.
 *  Pra navegar entre páginas, use NavBar variant="bottom". Barra que rola de lado não é esta (fica com as Tabs). */
export function BottomTabs({ tabs, value, defaultValue, onValueChange, label = 'Seções', desktop = 'top', className }: BottomTabsProps) {
  return (
    <T.Root className={cn('ui-btabs', `ui-btabs--desk-${desktop}`, className)} value={value} defaultValue={defaultValue ?? tabs[0]?.value} onValueChange={onValueChange}>
      <T.List className="ui-btabs__list" aria-label={label}>
        {tabs.map((t) => (
          <T.Trigger key={t.value} value={t.value} className="ui-btabs__trigger">
            {t.icon && <span className="ui-btabs__icon" aria-hidden="true">{t.icon}</span>}
            <span className="ui-btabs__label">{t.label}</span>
            {t.badge != null && <span className="ui-nav__badge">{t.badge}</span>}
          </T.Trigger>
        ))}
      </T.List>
      {tabs.map((t) => <T.Content key={t.value} value={t.value} className="ui-btabs__panel">{t.content}</T.Content>)}
    </T.Root>
  );
}
