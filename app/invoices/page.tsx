import Link from "next/link";
import { InvoiceTable } from "@/components/invoice-table";
import { sampleInvoices } from "@/lib/constants/invoices";

export default function InvoicesPage() {
  return (
    <main className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Invoices</h1>
          <p className="mt-2 text-slate-400">Manage invoice lifecycle from draft to confirmed USDC settlement.</p>
        </div>
        <Link className="rounded-xl bg-brand px-4 py-2 font-medium text-white" href="/invoices/new">
          New invoice
        </Link>
      </div>
      <InvoiceTable invoices={sampleInvoices} />
    </main>
  );
}
