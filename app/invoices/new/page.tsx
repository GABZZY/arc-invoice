import { InvoiceForm } from "@/components/invoice-form";

export default function NewInvoicePage() {
  return (
    <main className="space-y-8 pb-10">
      <div className="flex flex-col gap-4 border-b border-[#c9d1c8] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#547065]">Collections</p>
          <h1 className="mt-3 text-4xl font-medium text-[#163026]">Create an invoice</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#607168]">
            Prepare a client-ready USDC invoice with clear settlement instructions, then email the PDF directly from PayIndex.
          </p>
        </div>
        <p className="border border-[#9bb795] bg-[#d9e5d6] px-4 py-2 text-sm font-medium text-[#35674e]">Ready to send</p>
      </div>
      <InvoiceForm />
    </main>
  );
}
