"use client";

import { useEffect, useMemo, useState } from "react";
import { readBusinessProfile } from "@/lib/utils/profile-storage";
import { saveSentInvoice } from "@/lib/utils/invoice-storage";
import { InvoiceService } from "@/services/invoices/invoice-service";
import type { InvoiceDeliveryPayload } from "@/types/invoice";
import {
  formatConvertedAmount,
  quoteFiatFromUsdc,
  quoteUsdcFromFiat,
  supportedInvoiceCurrencies,
  type SupportedInvoiceCurrency,
  USDC_FIAT_RATES
} from "@/lib/utils/usdc-conversion";

type FormState = {
  fromEmail: string;
  fromName: string;
  fromAddress: string;
  fromPhone: string;
  fromTaxNumber: string;
  fromArcUsdcAddress: string;
  payoutNote: string;
  clientEmail: string;
  clientName: string;
  clientAddress: string;
  clientPhone: string;
  amount: string;
  dueDate: string;
  description: string;
};

const initialFormState: FormState = {
  fromEmail: "",
  fromName: "",
  fromAddress: "",
  fromPhone: "",
  fromTaxNumber: "",
  fromArcUsdcAddress: "",
  payoutNote: "",
  clientEmail: "",
  clientName: "",
  clientAddress: "",
  clientPhone: "",
  amount: "",
  dueDate: "",
  description: ""
};

export function InvoiceForm() {
  const invoiceService = useMemo(() => new InvoiceService(), []);
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [quoteCurrency, setQuoteCurrency] = useState<SupportedInvoiceCurrency>("USD");
  const [fiatAmount, setFiatAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingContact, setIsSavingContact] = useState(false);
  const [savedContactName, setSavedContactName] = useState<string | null>(null);
  const [createdInvoiceNumber, setCreatedInvoiceNumber] = useState<string | null>(null);
  const [sendStatus, setSendStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateField = (field: keyof FormState, value: string) => {
    setFormState((current) => ({ ...current, [field]: value }));
  };

  const updateUsdcAmount = (value: string) => {
    updateField("amount", value);
    const amount = Number(value);
    setFiatAmount(value === "" || !Number.isFinite(amount) ? "" : formatConvertedAmount(quoteFiatFromUsdc(amount, quoteCurrency)));
  };

  const updateFiatAmount = (value: string) => {
    setFiatAmount(value);
    const amount = Number(value);
    updateField("amount", value === "" || !Number.isFinite(amount) ? "" : formatConvertedAmount(quoteUsdcFromFiat(amount, quoteCurrency), 6));
  };

  const updateQuoteCurrency = (currency: SupportedInvoiceCurrency) => {
    setQuoteCurrency(currency);
    const amount = Number(formState.amount);
    setFiatAmount(formState.amount === "" || !Number.isFinite(amount) ? "" : formatConvertedAmount(quoteFiatFromUsdc(amount, currency)));
  };

  useEffect(() => {
    const profile = readBusinessProfile();

    setFormState((current) => ({
      ...current,
      fromEmail: current.fromEmail || profile.businessEmail,
      fromName: current.fromName || profile.businessName,
      fromAddress: current.fromAddress || profile.billingAddress,
      fromPhone: current.fromPhone || profile.phoneNumber,
      fromTaxNumber: current.fromTaxNumber || profile.taxNumber,
      fromArcUsdcAddress: current.fromArcUsdcAddress || profile.arcWalletAddress,
      payoutNote: current.payoutNote || profile.payoutNote
    }));
  }, []);

  const handleSaveContact = async () => {
    if (!formState.clientName.trim() || !formState.clientEmail.trim()) {
      setError("Add your client name and email before saving the contact.");
      setSavedContactName(null);
      return;
    }

    setIsSavingContact(true);
    setError(null);

    await new Promise((resolve) => setTimeout(resolve, 300));

    setSavedContactName(formState.clientName.trim());
    setIsSavingContact(false);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formState.clientName.trim() || !formState.amount.trim() || !formState.dueDate) {
      setError("Client name, amount, and due date are required to create an invoice.");
      setCreatedInvoiceNumber(null);
      setSendStatus(null);
      return;
    }

    if (!formState.clientEmail.trim()) {
      setError("Client email is required so the invoice can be sent automatically.");
      setCreatedInvoiceNumber(null);
      setSendStatus(null);
      return;
    }

    if (!formState.fromArcUsdcAddress.trim()) {
      setError("Add the sender Arc USDC address in your profile or invoice form before creating the invoice.");
      setCreatedInvoiceNumber(null);
      setSendStatus(null);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSendStatus(null);

    try {
      const createdInvoice = await invoiceService.createDraftInvoice({
        customerName: formState.clientName.trim(),
        total: Number(formState.amount) || 0,
        currency: "USDC",
        dueDate: formState.dueDate
      });

      const deliveryPayload: InvoiceDeliveryPayload = {
        invoice: {
          ...createdInvoice,
          status: "sent"
        },
        from: {
          name: formState.fromName.trim(),
          email: formState.fromEmail.trim(),
          address: formState.fromAddress.trim(),
          phone: formState.fromPhone.trim()
        },
        to: {
          name: formState.clientName.trim(),
          email: formState.clientEmail.trim(),
          address: formState.clientAddress.trim(),
          phone: formState.clientPhone.trim()
        },
        description: formState.description.trim(),
        paymentDetails: {
          arcUsdcAddress: formState.fromArcUsdcAddress.trim(),
          taxNumber: formState.fromTaxNumber.trim(),
          payoutNote: formState.payoutNote.trim()
        },
        ...(fiatAmount && Number(formState.amount)
          ? {
              conversionQuote: {
                currency: quoteCurrency,
                fiatAmount: Number(fiatAmount),
                rate: USDC_FIAT_RATES[quoteCurrency]
              }
            }
          : {})
      };

      const sendResponse = await fetch("/api/invoices/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(deliveryPayload)
      });

      if (!sendResponse.ok) {
        const responseText = await sendResponse.text();
        let sendResult: { error?: string } | null = null;

        if (responseText) {
          try {
            sendResult = JSON.parse(responseText) as { error?: string };
          } catch {
            sendResult = { error: responseText };
          }
        }

        throw new Error(sendResult?.error || "Unable to send invoice email.");
      }

      saveSentInvoice({ ...createdInvoice, status: "sent" });
      setCreatedInvoiceNumber(createdInvoice.number);
      setSendStatus(`Invoice ${createdInvoice.number} was emailed to ${formState.clientEmail.trim()}.`);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Unable to create and send invoice right now.");
      setCreatedInvoiceNumber(null);
      setSendStatus(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="grid gap-6 app-surface p-6 lg:grid-cols-2" onSubmit={handleSubmit}>
      <section className="grid gap-4 border border-[#c9d1c8] bg-[#f7f7f2] p-5 lg:col-span-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#547065]">1 · Sender</p>
          <h2 className="mt-2 text-base font-semibold text-[#163026]">Your business details</h2>
          <p className="text-sm text-[#607168]">This information appears on the client-facing PDF invoice.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <label className="app-label">
            Email
            <input className="app-input" onChange={(event) => updateField("fromEmail", event.target.value)} placeholder="you@studio.com" value={formState.fromEmail} />
          </label>
          <label className="app-label">
            Name
            <input className="app-input" onChange={(event) => updateField("fromName", event.target.value)} placeholder="Gabriel Studio" value={formState.fromName} />
          </label>
          <label className="app-label">
            Address
            <input className="app-input" onChange={(event) => updateField("fromAddress", event.target.value)} placeholder="12 Admiralty Way, Lekki, Lagos" value={formState.fromAddress} />
          </label>
          <label className="app-label">
            Phone number
            <input className="app-input" onChange={(event) => updateField("fromPhone", event.target.value)} placeholder="+234 800 000 0000" value={formState.fromPhone} />
          </label>
          <label className="app-label">
            Tax number
            <input className="app-input" onChange={(event) => updateField("fromTaxNumber", event.target.value)} placeholder="TIN-20485" value={formState.fromTaxNumber} />
          </label>
          <label className="app-label">
            Sender Arc USDC address
            <input className="app-input" onChange={(event) => updateField("fromArcUsdcAddress", event.target.value)} placeholder="0x..." value={formState.fromArcUsdcAddress} />
          </label>
          <label className="app-label lg:col-span-2">
            Payout note
            <input className="app-input" onChange={(event) => updateField("payoutNote", event.target.value)} placeholder="Pay only in Arc USDC to the address above." value={formState.payoutNote} />
          </label>
        </div>
      </section>
      <section className="grid gap-4 border border-[#c9d1c8] bg-[#f7f7f2] p-5 lg:col-span-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#547065]">2 · Recipient</p>
          <h2 className="mt-2 text-base font-semibold text-[#163026]">Client details</h2>
          <p className="text-sm text-[#607168]">Add the billing contact who should receive the invoice by email.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="app-label">
            Email
            <input className="app-input" onChange={(event) => updateField("clientEmail", event.target.value)} placeholder="billing@acme.com" value={formState.clientEmail} />
          </label>
          <label className="app-label">
            Name
            <input className="app-input" onChange={(event) => updateField("clientName", event.target.value)} placeholder="Acme Inc." value={formState.clientName} />
          </label>
          <label className="app-label md:col-span-2">
            Address
            <input className="app-input" onChange={(event) => updateField("clientAddress", event.target.value)} placeholder="44 Market Street, London" value={formState.clientAddress} />
          </label>
          <label className="app-label">
            Phone
            <input className="app-input" onChange={(event) => updateField("clientPhone", event.target.value)} placeholder="+44 20 7946 0958" value={formState.clientPhone} />
          </label>
          <div className="flex items-end">
            <button className="pi-button w-full px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-70" disabled={isSavingContact} onClick={() => void handleSaveContact()} type="button">
              {isSavingContact ? "Saving..." : "Save Contact"}
            </button>
          </div>
        </div>
      </section>
      <section className="grid gap-4 border border-[#c9d1c8] bg-[#f7f7f2] p-5 lg:col-span-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#547065]">3 · Amount</p>
          <h2 className="mt-2 text-base font-semibold text-[#163026]">USDC settlement quote</h2>
          <p className="text-sm text-[#607168]">Enter either amount. The linked field updates automatically; payment remains settled in USDC.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-[1fr_180px_1fr] md:items-end">
          <label className="app-label">
            Amount (USDC)
            <input className="app-input" min="0" onChange={(event) => updateUsdcAmount(event.target.value)} placeholder="1250.00" step="0.01" type="number" value={formState.amount} />
          </label>
          <label className="app-label">
            Reference currency
            <select className="app-input" onChange={(event) => updateQuoteCurrency(event.target.value as SupportedInvoiceCurrency)} value={quoteCurrency}>
              {supportedInvoiceCurrencies.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
            </select>
          </label>
          <label className="app-label">
            Amount ({quoteCurrency})
            <input className="app-input" min="0" onChange={(event) => updateFiatAmount(event.target.value)} placeholder="Enter a reference amount" step="0.01" type="number" value={fiatAmount} />
          </label>
        </div>
        <p className="border-l-2 border-[#8fac88] pl-3 text-xs leading-5 text-[#607168]">Indicative quote: 1 USDC = {USDC_FIAT_RATES[quoteCurrency].toLocaleString("en-US", { maximumFractionDigits: 4 })} {quoteCurrency}. The USDC amount is the amount requested for settlement.</p>
      </section>
      <label className="app-label">
        Due date
        <input className="app-input" onChange={(event) => updateField("dueDate", event.target.value)} type="date" value={formState.dueDate} />
      </label>
      <label className="app-label lg:col-span-2">
        Description
        <textarea className="app-input min-h-32" onChange={(event) => updateField("description", event.target.value)} placeholder="Describe the work, service, or billing period." value={formState.description} />
      </label>
      <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-[#dfe2e7] bg-[#fafafb] p-4 text-sm text-[#747984] lg:col-span-2">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <span>We will generate a PDF invoice and email it to your client with the settlement details above.</span>
          <button className="pi-button px-5 py-3 disabled:cursor-not-allowed disabled:opacity-70" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating & Sending..." : "Create & Send"}
          </button>
        </div>
        {savedContactName ? <p className="text-sm text-[#35674e]">Saved {savedContactName} as a client contact.</p> : null}
        {createdInvoiceNumber ? <p className="text-sm text-[#35674e]">Invoice {createdInvoiceNumber} created successfully.</p> : null}
        {sendStatus ? <p className="text-sm text-[#35674e]">{sendStatus}</p> : null}
        {error ? <p className="text-sm text-[#a23f3f]">{error}</p> : null}
      </div>
    </form>
  );
}
