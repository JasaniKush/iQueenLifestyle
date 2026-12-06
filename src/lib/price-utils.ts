const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export function formatWholesalePrice(
  price?: string | null,
  currency?: string | null
): string | null {
  if (!price) return null;
  const trimmed = String(price).trim();
  if (!trimmed) return null;

  if (/^[₹$€£]/.test(trimmed)) {
    return trimmed;
  }

  const code = String(currency || 'INR').trim().toUpperCase();
  const symbol = CURRENCY_SYMBOLS[code];
  if (symbol) {
    return `${symbol}${trimmed}`;
  }

  return `${code} ${trimmed}`;
}
