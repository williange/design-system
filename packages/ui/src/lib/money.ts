/**
 * Lê um valor digitado em reais e devolve centavos (inteiro), ou null se não der pra ler.
 * Aceita "1.234,56", "1234,56", "1234.56", "R$ 12", "-5,5", "1.234" (milhar).
 */
export function parseBRL(input: string): number | null {
  let s = input.replace(/R\$|\s|\u00a0/g, '');
  if (!s) return null;
  let neg = false;
  if (/^[-−]/.test(s)) { neg = true; s = s.slice(1); }
  if (!/^[\d.,]+$/.test(s)) return null;
  let intPart: string; let dec = '';
  if (s.includes(',')) {
    const parts = s.split(',');
    if (parts.length > 2) return null;
    intPart = parts[0]!.replace(/\./g, '');
    dec = parts[1]!;
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    intPart = s.replace(/\./g, '');
  } else if ((s.match(/\./g) ?? []).length === 1) {
    [intPart, dec] = s.split('.') as [string, string];
  } else if (!s.includes('.')) {
    intPart = s;
  } else return null;
  if (dec.length > 2 || !/^\d*$/.test(intPart) || !/^\d*$/.test(dec) || (intPart === '' && dec === '')) return null;
  const cents = Number(intPart || '0') * 100 + Number((dec + '00').slice(0, 2));
  return neg ? -cents : cents;
}

const fmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Centavos → "1.234,56" (sem "R$", pra campo de formulário). */
export const formatCentsInput = (cents: number | null | undefined) => (cents == null ? '' : (cents < 0 ? '-' : '') + fmt.format(Math.abs(cents) / 100));
