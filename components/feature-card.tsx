type FeatureCardProps = {
  title: string;
  value: string;
  description: string;
};

export function FeatureCard({ title, value, description }: FeatureCardProps) {
  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{title}</p>
      <h2 className="mt-3 text-3xl font-semibold">{value}</h2>
      <p className="mt-3 text-sm text-slate-300">{description}</p>
    </article>
  );
}
