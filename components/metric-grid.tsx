import { dashboardMetrics } from "@/lib/constants/dashboard";
import { FeatureCard } from "@/components/feature-card";

export function MetricGrid() {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {dashboardMetrics.map((metric) => (
        <FeatureCard key={metric.label} title={metric.label} value={metric.value} description={metric.description} />
      ))}
    </section>
  );
}
