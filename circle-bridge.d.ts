declare module "@/circle-bridge" {
  export function shortAddress(address: string, visibleChars?: number): string;
  export function buildTransferRequest(params: { recipient: string; amount: string | number }): {
    to: string;
    value: unknown;
    amount: string;
    summary: string;
  } | null;
  export function buildReceivePayload(address: string, networkName?: string): {
    address: string;
    networkName: string;
    shareText: string;
  } | null;
  export function buildTransferPreview(params: {
    recipient: string;
    amount: string | number;
    networkName?: string;
  }): {
    to: string;
    value: unknown;
    amount: string;
    summary: string;
    networkName: string;
    preview: string;
  } | null;
}
