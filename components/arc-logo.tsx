import Link from "next/link";

type ArcLogoProps = {
  compact?: boolean;
  className?: string;
};

export function ArcLogo({ compact = false, className = "" }: ArcLogoProps) {
  return (
    <Link aria-label="PayIndex home" className={`group inline-flex items-center gap-3 text-[#181a20] ${className}`} href="/">
      <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-cyan-300 via-violet-400 to-fuchsia-500 shadow-lg shadow-violet-950/40">
        <span className="absolute inset-[3px] rounded-[9px] bg-slate-950/90" />
        <svg aria-hidden="true" className="relative h-6 w-6" fill="none" viewBox="0 0 24 24">
          <path d="M6 19V5h6.1a4.1 4.1 0 1 1 0 8.2H6" stroke="url(#payindex-gradient)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.35" />
          <path d="m13.6 16.3 2.15 2.15L19 14.9" stroke="url(#payindex-gradient)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.35" />
          <defs>
            <linearGradient id="payindex-gradient" x1="5" x2="19" y1="5" y2="19">
              <stop stopColor="#67e8f9" />
              <stop offset=".52" stopColor="#a78bfa" />
              <stop offset="1" stopColor="#f0abfc" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      {!compact ? (
        <span className="leading-none">
          <span className="block text-[15px] font-semibold tracking-tight">PayIndex</span>
          <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.24em] text-cyan-200/70">Payments, indexed</span>
        </span>
      ) : null}
    </Link>
  );
}
