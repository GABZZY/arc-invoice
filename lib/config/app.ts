export const appConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "ArcInvoice Pro",
  chainId: Number(process.env.NEXT_PUBLIC_ARC_CHAIN_ID ?? 0),
  settlementCurrency: "USDC",
  privacyMode: "abstracted-future-arc-confidential-transfers"
} as const;
