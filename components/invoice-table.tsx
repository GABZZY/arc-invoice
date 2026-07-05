import type { Invoice } from "@/types/invoice";
import { formatCurrency } from "@/lib/utils/format";

export function InvoiceTable({ invoices }: { invoices: Invoice[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
        <thead className="bg-slate-800/60 text-slate-300">
          <tr>
            <th className="px-4 py-3">Invoice</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Due</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {invoices.map((invoice) => (
            <tr key={invoice.id}>
              <td className="px-4 py-3 font-medium">{invoice.number}</td>
              <td className="px-4 py-3 text-slate-300">{invoice.customerName}</td>
              <td className="px-4 py-3">{formatCurrency(invoice.total, invoice.currency)}</td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-wide text-brand-muted">
                  {invoice.status}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-300">{invoice.dueDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
