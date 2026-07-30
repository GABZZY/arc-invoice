import fs from "fs";
import path from "path";
import type { InvoiceDeliveryPayload } from "@/types/invoice";

const DATA_DIR = path.join(process.cwd(), ".data");
const INVOICES_FILE = path.join(DATA_DIR, "invoices.json");

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readAllInvoices(): Record<string, InvoiceDeliveryPayload> {
  ensureDataDir();
  try {
    const raw = fs.readFileSync(INVOICES_FILE, "utf-8");
    return JSON.parse(raw) as Record<string, InvoiceDeliveryPayload>;
  } catch {
    return {};
  }
}

function writeAllInvoices(invoices: Record<string, InvoiceDeliveryPayload>): void {
  ensureDataDir();
  fs.writeFileSync(INVOICES_FILE, JSON.stringify(invoices, null, 2), "utf-8");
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