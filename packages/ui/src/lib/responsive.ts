import { breakpoints, media, type Breakpoint } from '@williange/tokens';
import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore, type MutableRefObject, type Ref, type RefObject } from 'react';

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** true quando a media query bate. No servidor (SSR) devolve `fallback` (padrão false). Ex.: useMediaQuery(media['below-sm']). */
export function useMediaQuery(query: string, fallback = false): boolean {
  const subscribe = useCallback((cb: () => void) => {
    if (typeof window === 'undefined' || !window.matchMedia) return () => {};
    const m = window.matchMedia(query);
    m.addEventListener?.('change', cb);
    return () => m.removeEventListener?.('change', cb);
  }, [query]);
  return useSyncExternalStore(subscribe, () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : fallback), () => fallback);
}

const ORDER = Object.keys(breakpoints) as Breakpoint[];
/** Maior breakpoint atingido pela tela ('base' abaixo de sm). Use pra decidir em JS (ex.: NavBar embaixo no celular). Prefira CSS quando der. */
export function useBreakpoint(): Breakpoint | 'base' {
  const sm = useMediaQuery(media.sm), md = useMediaQuery(media.md), lg = useMediaQuery(media.lg), xl = useMediaQuery(media.xl);
  const x2 = useMediaQuery(media['2xl']), x3 = useMediaQuery(media['3xl']), x4 = useMediaQuery(media['4xl']);
  const hit = [sm, md, lg, xl, x2, x3, x4];
  let cur: Breakpoint | 'base' = 'base';
  hit.forEach((h, i) => { if (h) cur = ORDER[i]; });
  return cur;
}

const ACTIVE = '[data-state="active"], [aria-current="page"], [aria-current="true"], [data-state="on"]';

/**
 * Lista que rola de lado (abas, navegação, botões colados):
 * - marca data-scroll-start / data-scroll-end quando há conteúdo escondido à esquerda / à direita (o CSS desbota a borda);
 * - mantém o item ativo inteiro à vista (ao montar e a cada troca), sem rolar a página na vertical.
 */
export function useScrollEdges<T extends HTMLElement>(ref?: RefObject<T | null>) {
  const own = useRef<T>(null);
  const el = ref ?? own;
  useIso(() => {
    const node = el.current;
    if (!node) return;
    const update = () => {
      const max = node.scrollWidth - node.clientWidth;
      const on = (k: string, v: boolean) => (v ? node.setAttribute(k, '') : node.removeAttribute(k));
      on('data-scroll-start', node.scrollLeft > 1);
      on('data-scroll-end', max > 1 && node.scrollLeft < max - 1);
    };
    const reveal = (smooth: boolean) => {
      const a = node.querySelector<HTMLElement>(ACTIVE);
      if (!a || node.scrollWidth <= node.clientWidth) return update();
      const nr = node.getBoundingClientRect(), ar = a.getBoundingClientRect();
      const pad = 24; // espaço do desbotado
      let left = node.scrollLeft;
      if (ar.left < nr.left + pad) left += ar.left - nr.left - pad;
      else if (ar.right > nr.right - pad) left += ar.right - nr.right + pad;
      else return update();
      const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (typeof node.scrollTo === 'function') node.scrollTo({ left, behavior: smooth && !reduce ? 'smooth' : 'auto' });
      else node.scrollLeft = left;
      update();
    };
    reveal(false);
    node.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => reveal(false)) : null;
    ro?.observe(node);
    const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(() => reveal(true)) : null;
    mo?.observe(node, { subtree: true, attributes: true, attributeFilter: ['data-state', 'aria-current'] });
    return () => { node.removeEventListener('scroll', update); ro?.disconnect(); mo?.disconnect(); };
  }, [el]);
  return own;
}

/** Junta refs (o do componente e o do usuário). */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (v: T | null) => { for (const r of refs) { if (typeof r === 'function') r(v); else if (r) (r as MutableRefObject<T | null>).current = v; } };
}
