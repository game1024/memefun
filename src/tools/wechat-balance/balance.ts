const MAX_INTEGER_DIGITS = 9;
const MAX_DECIMALS = 2;

/**
 * Normalize balance input while typing: digits plus at most one decimal point,
 * up to 9 integer digits and 2 decimal places. Partial values such as "12."
 * are kept so the user can continue typing.
 */
export function sanitizeBalanceInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const dotIndex = cleaned.indexOf('.');

  if (dotIndex === -1) {
    return cleaned
      .replace(/^0+(?=\d)/, '')
      .slice(0, MAX_INTEGER_DIGITS);
  }

  const integer = cleaned
    .slice(0, dotIndex)
    .replace(/^0+(?=\d)/, '')
    .slice(0, MAX_INTEGER_DIGITS);
  const decimals = cleaned
    .slice(dotIndex + 1)
    .replace(/\./g, '')
    .slice(0, MAX_DECIMALS);

  return `${integer || '0'}.${decimals}`;
}

/**
 * Format the stored balance for display: always two decimals and thousands
 * separators (e.g. "1234.5" → "1,234.50"). Empty or invalid input shows 0.00.
 */
export function formatBalance(raw: string): string {
  const trimmed = raw.trim();
  if (!/^\d+(?:\.\d*)?$/.test(trimmed)) return '0.00';

  const [integerRaw = '', decimalsRaw = ''] = trimmed.split('.');
  const integer = integerRaw.replace(/^0+(?=\d)/, '') || '0';
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const decimals = (decimalsRaw + '00').slice(0, MAX_DECIMALS);

  return `${grouped}.${decimals}`;
}
