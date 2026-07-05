export type InvoiceStatus = "draft" | "sent" | "viewed" | "pending" | "paid" | "completed";

export type Invoice = {
  id: string;
  number: string;
  customerName: string;
  total: number;
  currency: string;
  status: InvoiceStatus;
  dueDate: string;
};
