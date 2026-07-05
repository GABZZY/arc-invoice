const ISO_CURRENCY_CODES = new Set([
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "CAD",
  "AUD",
  "CHF",
  "CNY",
  "NGN"
]);

export function formatCurrency(amount: number, currency: string) {
  const normalizedCurrency = currency.toUpperCase();

  if (ISO_CURRENCY_CODES.has(normalizedCurrency)) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
      minimumFractionDigits: 2
    }).format(amount);
  }

  const formattedAmount = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);

  return `${formattedAmount} ${normalizedCurrency}`;
}
