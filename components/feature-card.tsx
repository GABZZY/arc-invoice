type FeatureCardProps = {
  title: string;
  value: string;
  description: string;
};

export function FeatureCard({ title, value, description }: FeatureCardProps) {
  return (
    <article className="app-surface p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#799681]">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#607168]">{title}</p>
      <h2 className="mt-5 text-3xl font-medium text-[#163026]">{value}</h2>
      <p className="mt-4 text-sm leading-6 text-[#607168]">{description}</p>
    </article>
  );
}
