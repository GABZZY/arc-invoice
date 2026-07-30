"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArcLogo } from "@/components/arc-logo";
import { ConnectWalletButton } from "@/components/connect-wallet-button";

const navItems: Array<{ href: Route; label: string }> = [
  { href: "/", label: "Overview" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/wallet", label: "Wallet tools" },
  { href: "/invoices/new", label: "New Invoice" },
  { href: "/profile", label: "Profile" }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-white text-[#1d2027]">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-5 sm:px-8 lg:px-10">
        <header className="mb-8 border-b border-[#eceef1] pb-5">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex flex-col gap-2">
                <ArcLogo className="[&>span:first-child]:border-[#4d7663] [&>span:first-child]:bg-[#d9e5d6] [&>span:first-child>span]:bg-[#f7f7f2] [&_svg]:h-5 [&_svg]:w-5 [&_span:nth-child(2)]:text-[#163026]" />
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#7b8089]">
                  Collections workspace
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-4 md:items-end">
              <ConnectWalletButton />
              <nav className="flex flex-wrap gap-1 text-sm text-[#737984] md:justify-end">
                {navItems.map((item) => (
                  <Link aria-current={pathname === item.href ? "page" : undefined} key={item.href} className={`rounded-xl border px-3 py-2 font-medium transition ${pathname === item.href ? "border-[#d9dce2] bg-white text-[#20232a] shadow-sm" : "border-transparent hover:border-[#e3e5e9] hover:bg-[#fafafb] hover:text-[#20232a]"}`} href={item.href}>
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-10 flex flex-col gap-2 border-t border-[#eceef1] pt-5 text-xs text-[#7b8089] sm:flex-row sm:items-center sm:justify-between">
          <span>Professional invoicing for stablecoin collections.</span>
          <span className="font-medium uppercase tracking-[0.14em] text-[#5c5cce]">Powered by Arc</span>
        </footer>
      </div>
    </div>
  );
}
