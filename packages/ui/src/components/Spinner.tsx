import { cn } from '../lib/cn';

export function Spinner({ className, label = 'Carregando' }: { className?: string; label?: string }) {
  return <span className={cn('ui-spinner', className)} role="status" aria-label={label} />;
}
