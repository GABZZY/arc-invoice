"use client";

import { useCallback, useEffect, useState } from "react";
import { BrowserProvider, type Eip1193Provider } from "ethers";
import { ConnectWalletButton } from "@/components/connect-wallet-button";

declare global {
  interface Window {
    ethereum?: Eip1193Provider & {
      on?: (event: string, listener: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
      request?: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

export function WalletAccessGate({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [account, setAccount] = useState<string | null>(null);

  const syncWalletAccess = useCallback(async () => {
    if (!window.ethereum) {
      setAccount(null);
      setIsReady(true);
      return;
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = (await provider.send("eth_accounts", [])) as string[];
      setAccount(accounts[0] ?? null);
    } catch {
      setAccount(null);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    void syncWalletAccess();

    if (!window.ethereum?.on || !window.ethereum?.removeListener) {
      return;
    }

    const handleAccountsChanged = (accounts: unknown) => {
      const nextAccount = Array.isArray(accounts) ? String(accounts[0] ?? "") : "";
      setAccount(nextAccount || null);
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);

    return () => {
      window.ethereum?.removeListener?.("accountsChanged", handleAccountsChanged);
    };
  }, [syncWalletAccess]);

  if (!isReady) {
    return <div className="min-h-screen bg-[#070b18]" />;
  }

  if (!account) {
    return (
      <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-6 py-10">
        <section className="w-full max-w-2xl rounded-[32px] border border-white/10 bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(30,41,59,0.88),rgba(37,99,235,0.14))] p-8 text-center shadow-2xl shadow-slate-950/50">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-cyan-200/75">Wallet connection required</p>
          <h1 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">Connect your wallet to enter the PayIndex workspace.</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            Dashboard, profile, and business operations are only available after a wallet is connected. This keeps the app experience tied to an active operator wallet.
          </p>
          <div className="mt-8 flex justify-center">
            <ConnectWalletButton />
          </div>
        </section>
      </main>
    );
  }

  return <>{children}</>;
}