export function InvoiceForm() {
  return (
    <form className="grid gap-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:grid-cols-2">
      <label className="grid gap-2 text-sm">
        Customer name
        <input className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Acme Inc." />
      </label>
      <label className="grid gap-2 text-sm">
        Customer email
        <input className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="billing@acme.com" />
      </label>
      <label className="grid gap-2 text-sm">
        Amount (USDC)
        <input className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="1250.00" />
      </label>
      <label className="grid gap-2 text-sm">
        Due date
        <input className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" type="date" />
      </label>
      <label className="grid gap-2 text-sm lg:col-span-2">
        Description
        <textarea className="min-h-32 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Monthly retainer with optional token auto-conversion to USDC." />
      </label>
      <div className="lg:col-span-2 flex items-center justify-between rounded-xl border border-dashed border-slate-700 p-4 text-sm text-slate-400">
        <span>Recurring billing, PDF export, QR code, and Arc privacy hooks are designed as modular next steps.</span>
        <button className="rounded-xl bg-brand px-4 py-2 font-medium text-white" type="submit">
          Save draft
        </button>
      </div>
    </form>
  );
}
