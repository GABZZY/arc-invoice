import { InvoiceForm } from "@/components/invoice-form";

export default function NewInvoicePage() {
  return (
    <main className="space-y-8 pb-10">
      <div className="flex flex-col gap-4 border-b border-[#eceef1] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#7478bc]">Collections</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#1d2027]">Create an invoice</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#747984]">
            Prepare a client-ready USDC invoice with clear settlement instructions, then email the PDF directly from PayIndex.
          </p>
        </div>
        <p className="rounded-xl border border-[#e2e4e8] bg-white px-4 py-2 text-sm font-medium text-[#5656d9] shadow-sm">Ready to send</p>
      </div>
      <InvoiceForm />
    </main>
  );
}
