"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BrowserProvider, formatUnits } from "ethers";
import { ARC_TESTNET, isArcTestnet } from "@/lib/config/arc-chain";
import { readSentInvoices } from "@/lib/utils/invoice-storage";
import { readBusinessProfile } from "@/lib/utils/profile-storage";
import { formatCurrency } from "@/lib/utils/format";
import type { Invoice } from "@/types/invoice";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function Icon({ name }: { name: "arrow-up" | "arrow-down" | "bell" | "copy" | "check" | "invoice" }) {
  const paths = {
    "arrow-up": <path d="M12 19V5m0 0-5 5m5-5 5 5" />,
    "arrow-down": <path d="M12 5v14m0 0 5-5m-5 5-5-5" />,
    bell: <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 22h4" />,
    copy: <><rect height="13" rx="2" width="13" x="8" y="8" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    invoice: <><path d="M6 2h9l3 3v17H6z" /><path d="M15 2v4h4M9 11h6M9 15h6M9 19h4" /></>
  };

  return <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">{paths[name]}</svg>;
}

export function DashboardWorkspace() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletBalance, setWalletBalance] = useState<string | null>(null);
  const [profileAddress, setProfileAddress] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [receiveOpen, setReceiveOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const refreshDashboard = useCallback(async () => {
    setInvoices(readSentInvoices());
    const profile = readBusinessProfile();
    setProfileAddress(profile.arcWalletAddress);

    if (!window.ethereum) return;

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = (await provider.send("eth_accounts", [])) as string[];
      const network = await provider.getNetwork();
      const address = accounts[0] || "";
      setWalletAddress(address);

      if (address && isArcTestnet(Number(network.chainId))) {
        const balance = await provider.getBalance(address);
        setWalletBalance(formatUnits(balance, ARC_TESTNET.nativeCurrency.decimals));
      } else {
        setWalletBalance(null);
      }
    } catch {
      setWalletBalance(null);
    }
  }, []);

  useEffect(() => {
    void refreshDashboard();
    window.addEventListener("arcinvoice:invoices-updated", refreshDashboard);
    window.addEventListener("storage", refreshDashboard);
    window.ethereum?.on?.("accountsChanged", refreshDashboard);
    window.ethereum?.on?.("chainChanged", refreshDashboard);

    return () => {
      window.removeEventListener("arcinvoice:invoices-updated", refreshDashboard);
      window.removeEventListener("storage", refreshDashboard);
      window.ethereum?.removeListener?.("accountsChanged", refreshDashboard);
      window.ethereum?.removeListener?.("chainChanged", refreshDashboard);
    };
  }, [refreshDashboard]);

  const balance = useMemo(() => {
    if (!walletBalance) return null;
    const numeric = Number(walletBalance);
    return Number.isFinite(numeric) ? new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 }).format(numeric) : walletBalance;
  }, [walletBalance]);

  const notifications = useMemo(() => invoices.slice(0, 3).map((invoice) => ({
    id: invoice.id,
    title: `Invoice ${invoice.number} sent`,
    detail: `${formatCurrency(invoice.total, invoice.currency)} requested from ${invoice.customerName}`
  })), [invoices]);

  const receiveAddress = walletAddress || profileAddress;

  const copyReceiveAddress = async () => {
    if (!receiveAddress) return;
    await navigator.clipboard.writeText(receiveAddress);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="space-y-7 pb-10">
      <section className="relative overflow-visible border border-[#285141] bg-[#163026] p-6 text-[#f7f7f2] shadow-[10px_12px_0_rgba(20,35,31,0.12)] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#b8d87e]">Wallet overview</p>
            <h1 className="mt-3 text-2xl font-medium sm:text-3xl">Your Arc USDC wallet</h1>
          </div>
          <div className="relative">
            <button aria-expanded={notificationsOpen} aria-label="Open notifications" className="relative grid h-10 w-10 place-items-center border border-white/20 text-[#f7f7f2] transition hover:bg-white/10" onClick={() => setNotificationsOpen((current) => !current)} type="button">
              <Icon name="bell" />
              {notifications.length ? <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#b8d87e]" /> : null}
            </button>
            {notificationsOpen ? <div className="absolute right-0 top-12 z-20 w-[min(22rem,calc(100vw-3rem))] border border-[#bfcdbd] bg-[#fbfcf8] p-3 text-[#163026] shadow-xl">
              <div className="flex items-center justify-between border-b border-[#d8dfd6] px-2 pb-3"><p className="font-semibold">Notifications</p><button className="text-xs text-[#547065] hover:text-[#163026]" onClick={() => setNotificationsOpen(false)} type="button">Close</button></div>
              {notifications.length ? <ul className="divide-y divide-[#d8dfd6]">{notifications.map((notification) => <li className="px-2 py-3" key={notification.id}><p className="text-sm font-medium">{notification.title}</p><p className="mt-1 text-xs leading-5 text-[#607168]">{notification.detail}</p></li>)}</ul> : <p className="px-2 py-5 text-sm text-[#607168]">You are all caught up.</p>}
            </div> : null}
          </div>
        </div>

        <div className="mt-10 border-y border-white/15 py-6">
          <p className="text-sm text-[#c8d3cc]">Available balance</p>
          <p className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl">{balance ? `${balance} USDC` : "—"}</p>
          <p className="mt-3 text-xs text-[#b8c8bd]">{walletAddress ? `Connected: ${shortenAddress(walletAddress)}` : "Connect a wallet to view live balance"}</p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-md">
          <Link className="group flex min-h-24 flex-col justify-between bg-[#b8d87e] p-4 text-[#10221e] transition hover:-translate-y-0.5 hover:bg-[#d2ec9f]" href="/invoices/new"><span className="grid h-8 w-8 place-items-center border border-[#547065]/35"><Icon name="arrow-up" /></span><span className="mt-4 text-sm font-semibold">Send invoice</span></Link>
          <button className="group flex min-h-24 flex-col justify-between border border-white/25 bg-white/5 p-4 text-left text-white transition hover:-translate-y-0.5 hover:bg-white/10" onClick={() => setReceiveOpen((current) => !current)} type="button"><span className="grid h-8 w-8 place-items-center border border-white/25"><Icon name="arrow-down" /></span><span className="mt-4 text-sm font-semibold">Receive USDC</span></button>
        </div>

        {receiveOpen ? <div className="mt-4 max-w-md border border-[#b8d87e]/45 bg-[#0d211a] p-4"><p className="text-sm font-semibold text-[#b8d87e]">Receive Arc USDC</p><p className="mt-1 text-xs leading-5 text-[#c8d3cc]">Share this settlement address with a payer. Only accept USDC on Arc.</p>{receiveAddress ? <div className="mt-4 flex items-center gap-2 border border-white/20 bg-white/5 p-3"><code className="min-w-0 flex-1 truncate text-xs">{receiveAddress}</code><button aria-label="Copy wallet address" className="shrink-0 p-1 text-[#b8d87e] hover:text-white" onClick={() => void copyReceiveAddress()} type="button"><Icon name={copied ? "check" : "copy"} /></button></div> : <Link className="mt-4 inline-block border border-[#b8d87e] px-3 py-2 text-xs font-medium text-[#b8d87e] hover:bg-white/10" href="/profile">Add a settlement address</Link>}</div> : null}
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="border border-[#c9d1c8] bg-[#fbfcf8] shadow-[8px_10px_0_rgba(20,35,31,0.08)]">
          <div className="flex flex-col gap-3 border-b border-[#d8dfd6] p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-medium uppercase tracking-[0.18em] text-[#547065]">Invoice activity</p><h2 className="mt-2 text-xl font-semibold text-[#163026]">Recent invoices</h2></div><Link className="text-sm font-medium text-[#35674e] hover:text-[#163026]" href="/invoices">View all invoices →</Link></div>
          {invoices.length ? <ul className="divide-y divide-[#d8dfd6]">{invoices.slice(0, 6).map((invoice) => <li className="flex items-center gap-3 p-4 sm:p-5" key={invoice.id}><span className="grid h-10 w-10 shrink-0 place-items-center bg-[#e9eee5] text-[#35674e]"><Icon name="invoice" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[#163026]">{invoice.customerName}</p><p className="mt-1 text-xs text-[#607168]">{invoice.number} · Due {invoice.dueDate}</p></div><div className="text-right"><p className="text-sm font-semibold text-[#163026]">{formatCurrency(invoice.total, invoice.currency)}</p><span className="mt-1 inline-block bg-[#d9e5d6] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#35674e]">{invoice.status}</span></div></li>)}</ul> : <div className="grid min-h-60 place-items-center p-7 text-center"><div><span className="mx-auto grid h-11 w-11 place-items-center bg-[#e9eee5] text-[#547065]"><Icon name="invoice" /></span><h3 className="mt-4 font-semibold text-[#163026]">No invoice activity yet</h3><p className="mt-2 max-w-sm text-sm leading-6 text-[#607168]">Invoices you send will appear here immediately, along with their settlement status.</p><Link className="mt-5 inline-block bg-[#163026] px-4 py-2.5 text-sm font-medium text-[#f7f7f2] hover:bg-[#284b3e]" href="/invoices/new">Create your first invoice</Link></div></div>}
        </div>
        <aside className="border border-[#c9d1c8] bg-[#e9eee5] p-5"><p className="text-xs font-medium uppercase tracking-[0.18em] text-[#547065]">Workspace</p><h2 className="mt-2 text-xl font-semibold text-[#163026]">Quick access</h2><div className="mt-5 space-y-2"><Link className="block border border-[#b9c8b8] bg-[#f7f7f2] p-3 text-sm font-medium text-[#163026] transition hover:border-[#547065] hover:bg-white" href="/invoices/new">Create invoice <span aria-hidden="true">→</span></Link><Link className="block border border-[#b9c8b8] bg-[#f7f7f2] p-3 text-sm font-medium text-[#163026] transition hover:border-[#547065] hover:bg-white" href="/invoices">Manage invoices <span aria-hidden="true">→</span></Link><Link className="block border border-[#b9c8b8] bg-[#f7f7f2] p-3 text-sm font-medium text-[#163026] transition hover:border-[#547065] hover:bg-white" href="/profile">Business profile <span aria-hidden="true">→</span></Link></div><div className="mt-6 border-t border-[#b9c8b8] pt-5"><p className="text-sm font-semibold text-[#163026]">Settlement setup</p><p className="mt-2 text-xs leading-5 text-[#607168]">{profileAddress ? `Payout address: ${shortenAddress(profileAddress)}` : "Add your Arc USDC address in your business profile."}</p></div></aside>
      </section>
    </main>
  );
}