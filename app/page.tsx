import Link from "next/link";
import { ArcLogo } from "@/components/arc-logo";

const capabilities = [
  ["01", "Issue with confidence", "Build polished USDC invoices with your business identity, clear payment instructions, and a reliable delivery flow."],
  ["02", "Collect without friction", "Give clients a direct path to settlement while your team keeps every open receivable in view."],
  ["03", "Operate from one place", "Keep invoicing, wallet-directed collections, and treasury-ready workflows together in a calm operator workspace."]
];

const workflow = [
  ["Create", "Set the client, due date, amount, and settlement destination."],
  ["Send", "Deliver a professional PDF invoice with payment details included."],
  ["Settle", "Reconcile onchain payments and see your collection activity clearly."]
];

function ArrowUpRight() {
  return <span aria-hidden="true" className="text-lg leading-none">&#8599;</span>;
}

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f7f2] text-[#14231f]">
      <section className="relative isolate overflow-hidden bg-[#10221e] text-[#f5f5ed]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(ellipse_at_72%_25%,rgba(183,216,126,0.22),transparent_42%),radial-gradient(ellipse_at_22%_0%,rgba(101,169,142,0.16),transparent_36%)]" />
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-5 sm:px-8 sm:pb-24 lg:px-10">
          <header className="flex items-center justify-between border-b border-white/15 pb-5">
            <ArcLogo className="[&>span:first-child]:border-[#b8d87e]/40 [&>span:first-child]:bg-[#b8d87e] [&>span:first-child>span]:bg-[#10221e]" />
            <nav className="hidden items-center gap-7 text-sm text-[#d3ded5] md:flex"><a href="#product">Product</a><a href="#workflow">Workflow</a><a href="#principles">Why PayIndex</a></nav>
            <Link className="inline-flex items-center gap-2 border border-[#b8d87e] bg-[#b8d87e] px-4 py-2.5 text-sm font-semibold text-[#10221e] transition hover:bg-[#d2ec9f]" href="/dashboard">Open workspace <ArrowUpRight /></Link>
          </header>

          <div className="grid gap-14 pb-4 pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:pt-24">
            <div><p className="mb-7 text-xs font-medium uppercase tracking-[0.22em] text-[#b8d87e]">Stablecoin billing, made operational</p><h1 className="max-w-3xl text-5xl font-medium leading-[1.02] sm:text-6xl lg:text-7xl">The finance desk for <span className="font-serif italic text-[#b8d87e]">onchain</span> business.</h1><p className="mt-7 max-w-xl text-base leading-7 text-[#c8d3cc] sm:text-lg">PayIndex turns wallet-based invoicing into a composed, trustworthy client experience and a clearer daily workflow for your team.</p><div className="mt-9 flex flex-col gap-3 sm:flex-row"><Link className="inline-flex items-center justify-center gap-2 bg-[#b8d87e] px-5 py-3.5 text-sm font-semibold text-[#10221e] transition hover:bg-[#d2ec9f]" href="/dashboard">Start invoicing <ArrowUpRight /></Link><a className="inline-flex items-center justify-center border border-white/25 px-5 py-3.5 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10" href="#product">Explore the product</a></div></div>
            <div className="relative mx-auto w-full max-w-xl border border-white/15 bg-[#e6ebe1] p-3 text-[#14231f] shadow-[20px_24px_0_rgba(0,0,0,0.18)]">
              <div className="flex items-center justify-between border-b border-[#cad2c8] px-3 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#50635b]"><span>PayIndex</span><span>Collections overview</span></div>
              <div className="grid gap-3 p-3 sm:grid-cols-[0.9fr_1.1fr]"><div className="bg-[#173129] p-5 text-white"><p className="text-xs uppercase tracking-[0.16em] text-[#b8d87e]">This month</p><p className="mt-8 text-4xl font-medium">USDC</p><div className="mt-8 border-t border-white/20 pt-4 text-sm text-[#d2ddd5]">Onchain settlement, organized for your business.</div></div><div className="space-y-3"><div className="border border-[#c7d0c4] bg-[#f8f9f4] p-4"><div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.14em] text-[#65756d]"><span>Invoice</span><span className="text-[#35674e]">Sent</span></div><p className="mt-5 text-xl font-medium">Northstar Studio</p><div className="mt-4 flex items-end justify-between"><span className="text-sm text-[#64736c]">Due 28 Jun</span><span className="text-lg font-semibold">2,400 USDC</span></div></div><div className="grid grid-cols-2 gap-3"><div className="border border-[#c7d0c4] p-4"><p className="text-xs uppercase tracking-[0.12em] text-[#65756d]">Settlement</p><p className="mt-5 text-xl font-medium">Arc</p></div><div className="border border-[#c7d0c4] p-4"><p className="text-xs uppercase tracking-[0.12em] text-[#65756d]">Status</p><p className="mt-5 text-xl font-medium">Ready</p></div></div></div></div>
              <div className="flex items-center justify-between border-t border-[#cad2c8] px-3 py-3 text-xs text-[#65756d]"><span>Wallet-directed collections</span><span className="font-medium text-[#35674e]">Securely connected</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#d7ddd4] bg-[#e9eee5]" id="product"><div className="mx-auto grid max-w-7xl gap-6 px-5 py-6 sm:grid-cols-3 sm:px-8 lg:px-10">{[["Designed for", "Independent teams and ambitious finance operators"], ["Settlement", "Wallet-directed Arc USDC collection"], ["The outcome", "A credible invoice experience from issue to payment"]].map(([label, value]) => <div key={label} className="border-l border-[#94a59b] pl-4"><p className="text-xs font-medium uppercase tracking-[0.15em] text-[#5d7066]">{label}</p><p className="mt-2 text-sm font-medium leading-6 text-[#1c312a]">{value}</p></div>)}</div></section>
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28" id="principles"><div className="max-w-2xl"><p className="text-xs font-medium uppercase tracking-[0.2em] text-[#547065]">A better operating rhythm</p><h2 className="mt-5 text-4xl font-medium leading-tight text-[#163026] sm:text-5xl">Built for the moments between sending an invoice and seeing the funds arrive.</h2></div><div className="mt-14 grid border-t border-[#c9d1c8] md:grid-cols-3">{capabilities.map(([number, title, body]) => <article key={number} className="border-b border-[#c9d1c8] py-8 md:border-b-0 md:border-r md:px-7 md:first:pl-0 md:last:border-r-0 md:last:pr-0"><p className="text-sm font-medium text-[#5c806b]">{number}</p><h3 className="mt-12 text-2xl font-medium text-[#163026]">{title}</h3><p className="mt-4 max-w-xs text-sm leading-7 text-[#52655c]">{body}</p></article>)}</div></section>
      <section className="bg-[#d9e5d6]" id="workflow"><div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-10 lg:py-28"><div><p className="text-xs font-medium uppercase tracking-[0.2em] text-[#547065]">From invoice to settlement</p><h2 className="mt-5 text-4xl font-medium leading-tight text-[#163026] sm:text-5xl">A straightforward workflow for a new kind of treasury.</h2><Link className="mt-8 inline-flex items-center gap-2 border-b border-[#163026] pb-1 text-sm font-semibold text-[#163026]" href="/dashboard">Open the workspace <ArrowUpRight /></Link></div><div className="border-t border-[#a8bda8]">{workflow.map(([title, body], index) => <div className="grid gap-4 border-b border-[#a8bda8] py-6 sm:grid-cols-[64px_160px_1fr]" key={title}><span className="font-serif text-3xl italic text-[#47745d]">0{index + 1}</span><h3 className="text-xl font-medium text-[#163026]">{title}</h3><p className="max-w-md text-sm leading-7 text-[#486157]">{body}</p></div>)}</div></div></section>
      <section className="bg-[#f7f7f2] px-5 py-20 sm:px-8 lg:px-10 lg:py-28"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 border-y border-[#c9d1c8] py-14 lg:flex-row lg:items-end"><div className="max-w-3xl"><p className="text-xs font-medium uppercase tracking-[0.2em] text-[#547065]">PayIndex</p><h2 className="mt-5 text-4xl font-medium leading-tight text-[#163026] sm:text-6xl">A clear way to ask for payment in an onchain economy.</h2></div><Link className="inline-flex items-center gap-3 bg-[#163026] px-5 py-3.5 text-sm font-semibold text-[#f8f9f3] transition hover:bg-[#284b3e]" href="/dashboard">Launch PayIndex <ArrowUpRight /></Link></div><footer className="mx-auto flex max-w-7xl flex-col gap-4 pt-6 text-xs text-[#607168] sm:flex-row sm:items-center sm:justify-between"><ArcLogo className="[&>span:first-child]:h-8 [&>span:first-child]:w-8 [&>span:first-child]:border-[#4d7663] [&>span:first-child]:bg-[#d9e5d6] [&>span:first-child>span]:bg-[#f7f7f2] [&_svg]:h-5 [&_svg]:w-5 [&_span:nth-child(2)]:text-[#163026]" /><p>Professional invoicing for stablecoin collections.</p><p className="font-medium uppercase tracking-[0.14em] text-[#35674e]">Powered by Arc</p></footer></section>
    </main>
  );
}
