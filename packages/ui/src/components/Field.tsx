import * as LabelPrimitive from '@radix-ui/react-label';
import { createContext, useContext, useId, type ReactNode } from 'react';
import { cn } from '../lib/cn';

interface FieldCtx { id: string; hintId?: string; errorId?: string; invalid: boolean; required: boolean }
const Ctx = createContext<FieldCtx | null>(null);
/** Dentro de um <Field>, devolve os ids e o estado pra ligar rótulo, dica e erro ao controle. */
export const useField = () => useContext(Ctx);

export interface FieldProps {
  label: ReactNode;
  /** Texto de ajuda abaixo do controle. */
  hint?: ReactNode;
  /** Mensagem de erro. Quando presente, o controle fica aria-invalid. */
  error?: ReactNode;
  required?: boolean;
  className?: string;
  /** id do controle; gerado se faltar. */
  id?: string;
  children: ReactNode;
}

/** Rótulo + controle + dica + erro, com os aria-* ligados. Funciona com Input, Select e Switch. */
export function Field({ label, hint, error, required = false, className, id, children }: FieldProps) {
  const auto = useId();
  const cid = id ?? `f${auto.replace(/:/g, '')}`;
  const ctx: FieldCtx = { id: cid, hintId: hint ? `${cid}-hint` : undefined, errorId: error ? `${cid}-error` : undefined, invalid: !!error, required };
  return (
    <Ctx.Provider value={ctx}>
      <div className={cn('ui-field', className)} data-invalid={ctx.invalid || undefined}>
        <LabelPrimitive.Root htmlFor={cid} className="ui-label">
          {label}
          {required && <span className="ui-label__req" aria-hidden="true"> *</span>}
        </LabelPrimitive.Root>
        {children}
        {hint && <p id={ctx.hintId} className="ui-field__hint">{hint}</p>}
        {error && <p id={ctx.errorId} className="ui-field__error" role="alert">{error}</p>}
      </div>
    </Ctx.Provider>
  );
}

/** Props aria que um controle recebe do Field (usadas por Input e Select). */
export function useFieldControlProps(own: { id?: string; 'aria-describedby'?: string; 'aria-invalid'?: unknown; required?: boolean }) {
  const f = useField();
  const ownInvalid = own['aria-invalid'] === true || own['aria-invalid'] === 'true' ? true : undefined;
  if (!f) return { id: own.id, 'aria-describedby': own['aria-describedby'], 'aria-invalid': ownInvalid, required: own.required };
  const describedBy = [own['aria-describedby'], f.hintId, f.errorId].filter(Boolean).join(' ') || undefined;
  return {
    id: own.id ?? f.id,
    'aria-describedby': describedBy,
    'aria-invalid': ownInvalid ?? (f.invalid || undefined),
    required: own.required ?? (f.required || undefined),
  };
}
