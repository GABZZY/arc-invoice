export const USDC_FIAT_RATES = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  NGN: 1525,
  CAD: 1.37,
  AUD: 1.52
} as const;

export type SupportedInvoiceCurrency = keyof typeof USDC_FIAT_RATES;

export const supportedInvoiceCurrencies = Object.keys(USDC_FIAT_RATES) as SupportedInvoiceCurrency[];

export function quoteFiatFromUsdc(usdcAmount: number, currency: SupportedInvoiceCurrency) {
  return usdcAmount * USDC_FIAT_RATES[currency];
}

export function quoteUsdcFromFiat(fiatAmount: number, currency: SupportedInvoiceCurrency) {
  return fiatAmount / USDC_FIAT_RATES[currency];
}

export function formatConvertedAmount(amount: number, fractionDigits = 2) {
  return Number.isFinite(amount) ? amount.toFixed(fractionDigits) : "";
}