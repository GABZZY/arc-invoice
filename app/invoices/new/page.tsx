import { InvoiceForm } from "@/components/invoice-form";

export default function NewInvoicePage() {
  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Create invoice</h1>
        <p className="mt-2 text-slate-400">
          Build a USDC invoice with flexible line items, due dates, metadata, and a payment link.
        </p>
      </div>
      <InvoiceForm />
    </main>
  );
}
