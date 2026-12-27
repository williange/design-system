import * as T from '@radix-ui/react-toast';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { CheckIcon, InfoIcon, XIcon, AlertIcon } from '../lib/icons';

export type ToastTone = 'neutral' | 'success' | 'danger' | 'info' | 'warning';
export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /** Botão de ação (ex.: Desfazer). altText descreve a ação pra leitor de tela. */
  action?: { label: string; altText: string; onClick: () => void };
  /** ms; padrão 5000. */
  duration?: number;
}
interface Item extends ToastOptions { id: number; open: boolean }

const Ctx = createContext<((o: ToastOptions) => number) | null>(null);

/** Devolve `toast({ title, tone })`. Precisa de <ToastProvider> acima. */
export function useToast() {
  const fn = useContext(Ctx);
  if (!fn) throw new Error('useToast precisa de <ToastProvider> acima na árvore.');
  return { toast: fn };
}

const ICON: Record<ToastTone, ReactNode> = { neutral: null, success: <CheckIcon />, danger: <XIcon />, info: <InfoIcon />, warning: <AlertIcon /> };

/** Monta a região de avisos (canto inferior; topo no celular). Avisos de erro usam type="foreground" (anunciados na hora). */
export function ToastProvider({ children, label = 'Avisos' }: { children: ReactNode; label?: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const seq = useRef(0);
  const toast = useCallback((o: ToastOptions) => {
    const id = ++seq.current;
    setItems((xs) => [...xs, { ...o, id, open: true }]);
    return id;
  }, []);
  const close = (id: number) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, open: false } : x)));
  const remove = (id: number) => setItems((xs) => xs.filter((x) => x.id !== id));
  const value = useMemo(() => toast, [toast]);
  return (
    <Ctx.Provider value={value}>
      <T.Provider swipeDirection="right" label={label}>
        {children}
        {items.map((t) => {
          const tone = t.tone ?? 'neutral';
          return (
            <T.Root
              key={t.id}
              open={t.open}
              duration={t.duration ?? 5000}
              type={tone === 'danger' ? 'foreground' : 'background'}
              onOpenChange={(o) => { if (!o) { close(t.id); setTimeout(() => remove(t.id), 400); } }}
              className={cn('ui-toast', `ui-toast--${tone}`)}
            >
              {ICON[tone] && <span className="ui-toast__icon" aria-hidden="true">{ICON[tone]}</span>}
              <div className="ui-toast__text">
                <T.Title className="ui-toast__title">{t.title}</T.Title>
                {t.description && <T.Description className="ui-toast__desc">{t.description}</T.Description>}
              </div>
              {t.action && (
                <T.Action altText={t.action.altText} className="ui-btn ui-btn--secondary ui-btn--sm" onClick={t.action.onClick}>
                  {t.action.label}
                </T.Action>
              )}
              <T.Close className="ui-icon-btn ui-toast__close" aria-label="Fechar aviso"><XIcon /></T.Close>
            </T.Root>
          );
        })}
        <T.Viewport className="ui-toast__viewport" />
      </T.Provider>
    </Ctx.Provider>
  );
}
