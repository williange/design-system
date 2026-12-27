/** Junta classes, ignorando vazios. Sem dependência (clsx) pra manter o pacote pequeno. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
