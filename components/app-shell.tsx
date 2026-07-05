import type { Route } from "next";
import Link from "next/link";
import { ConnectWalletButton } from "@/components/connect-wallet-button";

const navItems: Array<{ href: Route; label: string }> = [
  { href: "/", label: "Overview" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/invoices/new", label: "New Invoice" }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6">
        <header className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-brand-muted">ArcInvoice Pro</p>
            <h1 className="text-xl font-semibold">Private stablecoin billing platform</h1>
          </div>
          <div className="flex flex-col gap-4 md:items-end">
            <nav className="flex flex-wrap gap-3 text-sm text-slate-300 md:justify-end">
              {navItems.map((item) => (
                <Link key={item.href} className="rounded-lg px-3 py-2 hover:bg-slate-800" href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <ConnectWalletButton />
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
