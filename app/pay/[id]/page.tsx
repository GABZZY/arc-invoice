"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BrowserProvider, isAddress, parseUnits } from "ethers";
import { ARC_TESTNET } from "@/lib/config/arc-chain";
import { shortAddress } from "@/circle-bridge";
import type { InvoiceDeliveryPayload } from "@/types/invoice";

type PageState = "loading" | "not-found" | "ready" | "paying" | "sent" | "error";

export default function PayInvoicePage({ params }: { params: { id: string } }) {
  const [payload, setPayload] = useState<InvoiceDeliveryPayload | null>(null);
  const [pageState, setPageState] = useState<PageState>("loading");
  const [account, setAccount] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch invoice details
  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await fetch(`/api/invoices/${params.id}`);
        if (!response.ok) {
          setPageState("not-found");
          return;
        }
        const data = (await response.json()) as { payload: InvoiceDeliveryPayload };
        setPayload(data.payload);
        setPageState("ready");
      } catch {
        setPageState("not-found");
      }
    };
    void fetchInvoice();
  }, [params.id]);

  // Sync connected wallet
  const syncAccount = useCallback(async () => {
    if (!window.ethereum) return;
    const provider = new BrowserProvider(window.ethereum);
    const accounts = (await provider.send("eth_accounts", [])) as string[];
    setAccount(accounts[0] ?? "");
  }, []);

  useEffect(() => {
    void syncAccount();
    window.ethereum?.on?.("accountsChanged", syncAccount);
    return () => window.ethereum?.removeListener?.("accountsChanged", syncAccount);
  }, [syncAccount]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      setErrorMessage("No EVM wallet found. Install MetaMask or another wallet to continue.");
      return;
    }
    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = (await provider.send("eth_requestAccounts", [])) as string[];
      setAccount(accounts[0] ?? "");
      setErrorMessage("");
    } catch {
      setErrorMessage("Wallet connection was rejected.");
    }
  };

  const payInvoice = async () => {
    if (!payload || !account || !isAddress(payload.paymentDetails.arcUsdcAddress)) {
      setErrorMessage("Connect your wallet and ensure the invoice has a valid payment address.");
      return;
    }

    setPageState("paying");
    setStatusMessage("");
    setErrorMessage("");

    try {
      const provider = new BrowserProvider(window.ethereum!);
      const network = await provider.getNetwork();
      if (Number(network.chainId) !== ARC_TESTNET.chainId) {
        throw new Error(`Switch your wallet to Arc Testnet (Chain ID: ${ARC_TESTNET.chainId}) before making payment.`);
      }

      const signer = await provider.getSigner();
      const amount = parseUnits(payload.invoice.total.toFixed(6), 18);
      const tx = await signer.sendTransaction({
        to: payload.paymentDetails.arcUsdcAddress,
        value: amount
      });

      setPageState("sent");
      setStatusMessage(`Payment sent! Transaction: ${tx.hash}`);
    } catch (error) {
      setPageState("ready");
      setErrorMessage(error instanceof Error ? error.message : "Payment failed.");
    }
  };

  if (pageState === "loading") {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="border border-[#c9d1c8] bg-[#f7f7f2] p-8 text-center">
          <p className="text-sm text-[#607168]">Loading invoice details...</p>
        </div>
      </main>
    );
  }

  if (pageState === "not-found" || !payload) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="border border-[#c9d1c8] bg-[#f7f7f2] p-8 text-center">
          <h1 className="text-2xl font-medium text-[#163026]">Invoice not found</h1>
          <p className="mt-3 text-sm text-[#607168]">
            This invoice may have expired or the link is incorrect. Please contact the sender for a new payment link.
          </p>
        </div>
      </main>
    );
  }

  const invoice = payload.invoice;
  const from = payload.from;
  const paymentDetails = payload.paymentDetails;

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="border border-[#c9d1c8] bg-[#fbfcf8] shadow-[8px_10px_0_rgba(20,35,31,0.08)]">
        {/* Header */}
        <div className="bg-[#163026] p-6 text-center sm:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#b8d87e]">PayIndex Invoice</p>
          <h1 className="mt-3 text-2xl font-semibold text-[#f7f7f2]">{invoice.number}</h1>
        </div>

        {/* Invoice body */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* From / To */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.15em] text-[#547065]">From</p>
              <p className="mt-1 font-medium text-[#163026]">{from.name}</p>
              <p className="text-sm text-[#607168]">{from.email}</p>
              {from.address && <p className="text-sm text-[#607168]">{from.address}</p>}
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.15em] text-[#547065]">To</p>
              <p className="mt-1 font-medium text-[#163026]">{payload.to.name}</p>
              <p className="text-sm text-[#607168]">{payload.to.email}</p>
            </div>
          </div>

          {/* Amount */}
          <div className="border-t border-[#d8dfd6] pt-5">
            <div className="flex items-baseline justify-between">
              <p className="text-sm text-[#607168]">Amount due</p>
              <p className="text-3xl font-semibold text-[#163026]">
                {invoice.total.toFixed(2)} <span className="text-base font-medium text-[#547065]">USDC</span>
              </p>
            </div>
            {payload.conversionQuote && (
              <p className="mt-1 text-right text-xs text-[#607168]">
                ≈ {payload.conversionQuote.fiatAmount.toFixed(2)} {payload.conversionQuote.currency}
                {" @ "}1 USDC = {payload.conversionQuote.rate.toFixed(4)} {payload.conversionQuote.currency}
              </p>
            )}
          </div>

          {/* Details */}
          <div className="border-t border-[#d8dfd6] pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#607168]">Due date</span>
              <span className="font-medium text-[#163026]">{invoice.dueDate}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#607168]">Status</span>
              <span className="font-medium text-[#35674e]">{invoice.status}</span>
            </div>
          </div>

          {/* Description */}
          {payload.description && (
            <div className="border-t border-[#d8dfd6] pt-4">
              <p className="text-xs font-medium uppercase tracking-[0.15em] text-[#547065]">Notes</p>
              <p className="mt-1 text-sm text-[#607168]">{payload.description}</p>
            </div>
          )}

          {/* Payment address */}
          <div className="border-t border-[#d8dfd6] pt-4">
            <p className="text-xs font-medium uppercase tracking-[0.15em] text-[#547065]">Payment address</p>
            <p className="mt-1 break-all font-mono text-sm text-[#163026]">
              {paymentDetails.arcUsdcAddress}
            </p>
            {paymentDetails.payoutNote && (
              <p className="mt-1 text-xs text-[#607168]">{paymentDetails.payoutNote}</p>
            )}
          </div>

          {/* Pay section */}
          <div className="border-t border-[#d8dfd6] pt-6">
            {pageState === "sent" ? (
              <div className="border border-[#8fac88] bg-[#e9eee5] p-4 text-center">
                <p className="font-medium text-[#163026]">Payment submitted!</p>
                {statusMessage && <p className="mt-2 break-all text-xs text-[#607168]">{statusMessage}</p>}
              </div>
            ) : (
              <div className="space-y-4">
                {!account ? (
                  <button
                    className="w-full bg-[#163026] px-5 py-3 font-medium text-[#f7f7f2] transition hover:bg-[#284b3e]"
                    onClick={connectWallet}
                    type="button"
                  >
                    Connect Wallet to Pay
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded border border-[#b9c8b8] bg-[#f7f7f2] px-4 py-2.5 text-sm">
                      <span className="text-[#607168]">Connected</span>
                      <span className="font-mono text-[#163026]">{shortAddress(account)}</span>
                    </div>
                    <button
                      className="w-full bg-[#163026] px-5 py-3 font-medium text-[#f7f7f2] transition hover:bg-[#284b3e] disabled:cursor-not-allowed disabled:opacity-70"
                      disabled={pageState === "paying"}
                      onClick={payInvoice}
                      type="button"
                    >
                      {pageState === "paying" ? "Sending Payment..." : `Pay ${invoice.total.toFixed(2)} USDC`}
                    </button>
                  </div>
                )}
                {errorMessage && (
                  <p className="border border-[#d4a3a3] bg-[#fdf0f0] p-3 text-sm text-[#a23f3f]">{errorMessage}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#d8dfd6] bg-[#f7f7f2] p-4 text-center text-xs text-[#607168]">
          Powered by PayIndex — Private stablecoin billing on Arc
        </div>
      </div>
    </main>
  );
}