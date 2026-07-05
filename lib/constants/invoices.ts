import type { Invoice } from "@/types/invoice";

export const sampleInvoices: Invoice[] = [
  {
    id: "inv_001",
    number: "ARC-001",
    customerName: "Acme Labs",
    total: 3200,
    currency: "USDC",
    status: "pending",
    dueDate: "2026-06-24"
  },
  {
    id: "inv_002",
    number: "ARC-002",
    customerName: "Northwind Ventures",
    total: 880,
    currency: "USDC",
    status: "paid",
    dueDate: "2026-06-18"
  },
  {
    id: "inv_003",
    number: "ARC-003",
    customerName: "Helios Commerce",
    total: 12000,
    currency: "USDC",
    status: "sent",
    dueDate: "2026-07-03"
  }
];
