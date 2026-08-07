"use client";

import Link from "next/link";
import { ArcLogo } from "../components/arc-logo";

const features = [
  ["Global settlement", "Move value across borders with transparent finality."],
  ["Reconciliation-ready", "Every invoice and wallet movement, clearly accounted for."],
  ["Team controls", "Roles, approvals and visibility for modern finance desks."],
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-[#181a20]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <ArcLogo compact={false} className="text-[#181a20]" />
          <span className="text-xl font-extrabold tracking-tight text-[#181a20]">PayIndex</span>
        </Link>
        <div className="hidden items-center gap-8 text-sm font-medium text-[#6d727c] md:flex"><a href="#product">Product</a><a href="#features">Solutions</a><a href="#features">Pricing</a><a href="#features">Docs</a></div>
        <Link className="pi-button px-4 py-2.5 text-sm" href="/dashboard">Connect Wallet</Link>
      </nav>

      <section className="relative mx-auto max-w-7xl px-6 pb-24 pt-20 lg:px-8 lg:pb-32 lg:pt-28">
        <div className="pointer-events-none absolute right-[-12rem] top-[-10rem] h-[38rem] w-[38rem] rounded-full bg-[#f7f7ff] blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e7e9ed] bg-white px-3 py-1.5 text-xs font-medium text-[#656b75] shadow-sm"><span className="h-1.5 w-1.5 rounded-full bg-[#72ad84]" /> Built for onchain finance teams</div>
          <h1 className="mt-7 text-5xl font-bold leading-[.98] tracking-[-0.065em] text-[#181a20] sm:text-7xl">Stablecoin billing,<br />made operational</h1>
          <p className="mt-6 text-lg text-[#737984] sm:text-xl">The finance desk for onchain business</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link className="pi-button px-5 py-3.5" href="/dashboard">Open the workspace</Link><a className="pi-button px-5 py-3.5" href="#product">Launch PayIndex</a></div>
        </div>
        <div className="relative mt-16 h-52 lg:absolute lg:right-10 lg:top-36 lg:mt-0 lg:w-[27rem]">
          <InvoiceCard className="absolute right-16 top-0 rotate-[5deg]" id="PI-2048" amount="12,450.00" status="Paid" />
          <InvoiceCard className="absolute right-0 top-28 -rotate-[4deg]" id="PI-2057" amount="8,200.00" status="Pending" />
        </div>
      </section>

      <section id="features" className="mx-auto grid max-w-7xl gap-4 px-6 pb-24 lg:grid-cols-3 lg:px-8">{features.map(([title, description]) => <article className="rounded-[18px] border border-[#f0f1f3] bg-[#f7f8fa] p-6" key={title}><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-[#717781]">{description}</p></article>)}</section>

      <section id="product" className="border-y border-[#eff0f2] bg-[#fafafb] px-6 py-20 lg:px-8"><div className="mx-auto max-w-7xl"><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#7478bc]">Operate with clarity</p><h2 className="mt-4 max-w-2xl text-4xl font-bold tracking-[-.045em]">One composed workspace for invoices, settlement, and treasury.</h2><Link className="pi-button mt-8 inline-block px-5 py-3" href="/invoices/new">Create an invoice</Link></div></section>
    </main>
  );
}

function InvoiceCard({ className, id, amount, status }: { className: string; id: string; amount: string; status: string }) {
  return <div className={`w-56 rounded-[18px] border border-[#e6e8ed] bg-white p-4 shadow-[0_14px_32px_rgba(24,27,35,.08)] ${className}`}><p className="text-xs text-[#747984]">Invoice · {id}<span className={`float-right rounded-full px-2 py-0.5 text-[10px] ${status === "Paid" ? "bg-[#edf8ef] text-[#468557]" : "bg-[#f9f4e9] text-[#927831]"}`}>{status}</span></p><p className="mt-2 text-lg font-bold tracking-tight">{amount} USDC</p></div>;
}
