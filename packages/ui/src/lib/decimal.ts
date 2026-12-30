/** Decimal values use a period (canonical text), never IEEE-754 numbers. */
export type DecimalValue = string | null;
export type DecimalError = 'required' | 'format' | 'ambiguous' | 'precision' | 'negative' | 'min' | 'max' | 'external' | 'uncommitted';
export type DecimalValidation =
  | { valid: true; value: DecimalValue }
  | { valid: false; reason: DecimalError; message: string };

export interface DecimalOptions {
  /** Maximum decimal places (0–18); no rounding. */
  precision?: number;
  allowNegative?: boolean;
  /** Bounds are canonical decimal strings (e.g. "0.25"). */
  min?: string;
  max?: string;
  required?: boolean;
  /** Only for monetary fields: accept a single leading "R$" when pasted. */
  allowCurrencyPrefix?: boolean;
}

const MAX_DIGITS = 80;
const error = (reason: DecimalError, message: string): DecimalValidation => ({ valid: false, reason, message });
const ok = (value: DecimalValue): DecimalValidation => ({ valid: true, value });
const canonical = /^(-?)(\d+)(?:\.(\d+))?$/;
const grouped = /^\d{1,3}(?:\.\d{3})+$/;

function normalized(negative: boolean, integer: string, fraction?: string) {
  const whole = integer.replace(/^0+(?=\d)/, '') || '0';
  const sign = negative && /[1-9]/.test(whole + (fraction ?? '')) ? '-' : '';
  return sign + whole + (fraction ? '.' + fraction : '');
}

function toScaled(value: string, scale: number) {
  const m = canonical.exec(value);
  if (!m || (m[3]?.length ?? 0) > scale) throw new RangeError('Decimal canônico incompatível com a precisão.');
  return (m[1] ? -1n : 1n) * BigInt(m[2] + (m[3] ?? '').padEnd(scale, '0'));
}

function fromScaled(value: bigint, scale: number) {
  const s = (value < 0n ? -value : value).toString().padStart(scale + 1, '0');
  return normalized(value < 0n, scale ? s.slice(0, -scale) : s, scale ? s.slice(-scale) : undefined);
}

function parseCanonical(value: string, precision: number): DecimalValidation {
  const m = canonical.exec(value);
  if (!m || m[2].length + (m[3]?.length ?? 0) > MAX_DIGITS) return error('format', 'Informe um número decimal válido.');
  if ((m[3]?.length ?? 0) > precision) return error('precision', `Use no máximo ${precision} casas decimais.`);
  return ok(normalized(!!m[1], m[2], m[3]));
}

/** Fail early for incompatible API configuration, instead of silently coercing consumer values. */
export function checkDecimalOptions({ precision = 6, min, max }: DecimalOptions = {}) {
  if (!Number.isInteger(precision) || precision < 0 || precision > 18) throw new RangeError('precision deve ser um inteiro entre 0 e 18.');
  for (const bound of [min, max]) {
    if (bound !== undefined && !parseCanonical(bound, precision).valid) throw new RangeError('min e max devem ser decimais canônicos dentro da precisão.');
  }
  if (min !== undefined && max !== undefined && toScaled(min, precision) > toScaled(max, precision)) throw new RangeError('min deve ser menor ou igual a max.');
  return precision;
}

/** Validate an already-canonical value, without interpreting the period as a locale separator. */
export function validateDecimalValue(value: DecimalValue, options: DecimalOptions = {}): DecimalValidation {
  const precision = checkDecimalOptions(options);
  if (value == null) return options.required ? error('required', 'Informe um valor.') : ok(null);
  const parsed = parseCanonical(value, precision);
  if (!parsed.valid) return parsed;
  const v = parsed.value!;
  const n = toScaled(v, precision);
  if (n < 0n && !options.allowNegative) return error('negative', 'Valores negativos não são permitidos.');
  if (options.min !== undefined && n < toScaled(options.min, precision)) return error('min', `O mínimo é ${formatDecimal(options.min)}.`);
  if (options.max !== undefined && n > toScaled(options.max, precision)) return error('max', `O máximo é ${formatDecimal(options.max)}.`);
  return parsed;
}

/** Strict pt-BR text parsing. Accepts comma as decimal, plus unambiguous dot decimals.
 * A single dot followed by three digits (e.g. 1.234) is ambiguous and refused;
 * write 1234 (milhar) or 1,234 (decimal). No rounding, malformed grouping or exponent.
 */
export function parseDecimalInput(input: string, options: DecimalOptions = {}): DecimalValidation {
  checkDecimalOptions(options);
  let t = input.trim();
  if (!t) return validateDecimalValue(null, options);
  let negative = false;
  if (/^[-−]/.test(t)) { negative = true; t = t.slice(1); }
  if (options.allowCurrencyPrefix && t.startsWith('R$')) {
    t = t.slice(2).trimStart();
    if (!negative && /^[-−]/.test(t)) { negative = true; t = t.slice(1); }
  }
  if (!/^[\d.,]+$/.test(t)) return error('format', 'Informe um número decimal válido.');
  let integer: string, fraction: string | undefined;
  if (t.includes(',')) {
    const pieces = t.split(',');
    if (pieces.length !== 2 || !/^\d+$/.test(pieces[1]) || !(/^\d*$/.test(pieces[0]) || grouped.test(pieces[0]))) {
      return error('format', 'Use a vírgula para os decimais e pontos apenas em grupos de milhar.');
    }
    integer = pieces[0].replace(/\./g, '');
    fraction = pieces[1];
  } else if (t.includes('.')) {
    if (/^\d{1,3}\.\d{3}$/.test(t)) return error('ambiguous', 'Número ambíguo. Use 1234 para milhar ou 1,234 para decimal.');
    if (/^\d{1,3}(?:\.\d{3}){2,}$/.test(t)) integer = t.replace(/\./g, '');
    else {
      const pieces = t.split('.');
      if (pieces.length !== 2 || !/^\d*$/.test(pieces[0]) || !/^\d+$/.test(pieces[1])) return error('format', 'Informe um número decimal válido.');
      [integer, fraction] = pieces;
    }
  } else integer = t;
  if (integer.length + (fraction?.length ?? 0) > MAX_DIGITS) return error('format', 'Informe um número com até 80 algarismos.');
  return validateDecimalValue(normalized(negative, integer, fraction), options);
}

/** Canonical decimal → pt-BR, preserving fractional digits and without conversion to number. */
export function formatDecimal(value: DecimalValue | undefined, { grouping = true, minimumFractionDigits = 0 }: { grouping?: boolean; minimumFractionDigits?: number } = {}) {
  if (value == null) return '';
  const m = canonical.exec(value);
  if (!m) return value;
  const whole = grouping ? m[2].replace(/\B(?=(\d{3})+(?!\d))/g, '.') : m[2];
  const fraction = (m[3] ?? '').padEnd(minimumFractionDigits, '0');
  return m[1] + whole + (fraction ? ',' + fraction : '');
}

/** Add/subtract decimal strings in integer space. Preserves the greater scale of the operands. */
export function stepDecimal(value: string, step: string, direction: 1 | -1, options: DecimalOptions = {}): string | null {
  const precision = checkDecimalOptions(options);
  const current = validateDecimalValue(value, options);
  const interval = parseCanonical(step, precision);
  if (!current.valid || !current.value || !interval.valid || !interval.value || toScaled(interval.value, precision) <= 0n) return null;
  const scale = Math.max(current.value.split('.')[1]?.length ?? 0, interval.value.split('.')[1]?.length ?? 0);
  const result = fromScaled(toScaled(current.value, scale) + BigInt(direction) * toScaled(interval.value, scale), scale);
  const valid = validateDecimalValue(result, options);
  return valid.valid ? valid.value : null;
}
