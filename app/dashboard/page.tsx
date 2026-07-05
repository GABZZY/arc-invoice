import { MetricGrid } from "@/components/metric-grid";
import { InvoiceTable } from "@/components/invoice-table";
import { sampleInvoices } from "@/lib/constants/invoices";

export default function DashboardPage() {
  return (
    <main className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Merchant dashboard</h1>
        <p className="mt-2 text-slate-400">
          Track stablecoin revenue, recurring schedules, vault allocations, and payment status in one place.
        </p>
      </div>
      <MetricGrid />
      <InvoiceTable invoices={sampleInvoices} />
    </main>
  );
}
