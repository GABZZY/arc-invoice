import type { Invoice } from "@/types/invoice";
import { formatCurrency } from "@/lib/utils/format";

export function InvoiceTable({ invoices }: { invoices: Invoice[] }) {
  return (
    <section className="overflow-hidden border border-[#c9d1c8] bg-[#fbfcf8] shadow-[8px_10px_0_rgba(20,35,31,0.08)]">
      <table className="min-w-full divide-y divide-[#d8dfd6] text-left text-sm">
        <thead className="bg-[#e9eee5] text-[#52655c]">
          <tr>
            <th className="px-4 py-3">Invoice</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Due</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#d8dfd6] text-[#163026]">
          {invoices.map((invoice) => (
            <tr className="transition hover:bg-[#f2f5ef]" key={invoice.id}>
              <td className="px-4 py-3 font-medium">{invoice.number}</td>
              <td className="px-4 py-3 text-[#52655c]">{invoice.customerName}</td>
              <td className="px-4 py-3">{formatCurrency(invoice.total, invoice.currency)}</td>
              <td className="px-4 py-3">
                <span className="bg-[#d9e5d6] px-3 py-1 text-xs font-medium uppercase tracking-wide text-[#35674e]">
                  {invoice.status}
                </span>
              </td>
              <td className="px-4 py-3 text-[#52655c]">{invoice.dueDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
