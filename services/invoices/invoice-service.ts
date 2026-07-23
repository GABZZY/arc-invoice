import type { Invoice } from "@/types/invoice";
import { sampleInvoices } from "@/lib/constants/invoices";

export class InvoiceService {
  async listInvoices(): Promise<Invoice[]> {
    return sampleInvoices;
  }

  async createDraftInvoice(payload: Omit<Invoice, "id" | "number" | "status">): Promise<Invoice> {
    const timestamp = Date.now();

    return {
      id: `draft_${timestamp}`,
      number: `ARC-${String(timestamp).slice(-6)}`,
      status: "draft",
      ...payload
    };
  }
}
