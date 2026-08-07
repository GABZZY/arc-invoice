import type { InvoiceDeliveryPayload } from "@/types/invoice";

const memoryStore = new Map<string, InvoiceDeliveryPayload>();

function readAllInvoices(): Record<string, InvoiceDeliveryPayload> {
  return Object.fromEntries(memoryStore.entries());
}

function writeAllInvoices(invoices: Record<string, InvoiceDeliveryPayload>): void {
  memoryStore.clear();
  Object.entries(invoices).forEach(([invoiceId, payload]) => {
    memoryStore.set(invoiceId, payload);
  });
}

export function saveInvoicePayload(invoiceId: string, payload: InvoiceDeliveryPayload): void {
  const invoices = readAllInvoices();
  invoices[invoiceId] = payload;
  writeAllInvoices(invoices);
}

export function getInvoicePayload(invoiceId: string): InvoiceDeliveryPayload | null {
  const invoices = readAllInvoices();
  return invoices[invoiceId] ?? null;
}