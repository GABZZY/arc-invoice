import Link from "next/link";
import { dashboardMetrics } from "@/lib/constants/dashboard";
import { FeatureCard } from "@/components/feature-card";

export default function HomePage() {
  return (
    <main className="space-y-10">
      <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-brand-muted">Arc stablecoin workflows</p>
        <h1 className="mt-4 text-4xl font-semibold">ArcInvoice Pro</h1>
        <p className="mt-4 max-w-3xl text-slate-300">
          Stablecoin-native billing for merchants that want invoice automation, wallet payments,
          auto-conversion into USDC, treasury controls, and a future-ready privacy layer on Arc.
        </p>
        <div className="mt-6 flex gap-4">
          <Link className="rounded-xl bg-brand px-5 py-3 font-medium text-white" href="/dashboard">
            Open dashboard
          </Link>
          <Link className="rounded-xl border border-slate-700 px-5 py-3 font-medium" href="/invoices/new">
            Create invoice
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboardMetrics.map((metric) => (
          <FeatureCard key={metric.label} title={metric.label} value={metric.value} description={metric.description} />
        ))}
      </section>
    </main>
  );
}
