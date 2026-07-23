"use client";

import { usePathname } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { WalletAccessGate } from "@/components/wallet-access-gate";

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/") {
    return <>{children}</>;
  }

  return (
    <AppShell>
      <WalletAccessGate>{children}</WalletAccessGate>
    </AppShell>
  );
}