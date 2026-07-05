import type { Invoice } from "@/types/invoice";
import { sampleInvoices } from "@/lib/constants/invoices";

export class InvoiceService {
  async listInvoices(): Promise<Invoice[]> {
    return sampleInvoices;
  }

  async createDraftInvoice(payload: Omit<Invoice, "id" | "number" | "status">): Promise<Invoice> {
    return {
      id: "draft_local",
      number: "ARC-DRAFT",
      status: "draft",
      ...payload
    };
  }
}
