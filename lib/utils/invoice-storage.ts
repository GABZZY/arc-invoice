import type { Invoice } from "@/types/invoice";

export const SENT_INVOICES_STORAGE_KEY = "arcinvoice.sent-invoices";

export function readSentInvoices(): Invoice[] {
  if (typeof window === "undefined") return [];

  try {
    const invoices = JSON.parse(window.localStorage.getItem(SENT_INVOICES_STORAGE_KEY) || "[]") as Invoice[];
    return Array.isArray(invoices) ? invoices : [];
  } catch {
    return [];
  }
}

export function saveSentInvoice(invoice: Invoice) {
  if (typeof window === "undefined") return;

  const invoices = readSentInvoices().filter((item) => item.id !== invoice.id);
  window.localStorage.setItem(SENT_INVOICES_STORAGE_KEY, JSON.stringify([{ ...invoice, status: "sent" }, ...invoices]));
  window.dispatchEvent(new Event("arcinvoice:invoices-updated"));
}