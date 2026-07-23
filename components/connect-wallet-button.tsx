"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BrowserProvider, formatUnits, type Eip1193Provider } from "ethers";
import { ARC_TESTNET, isArcTestnet } from "@/lib/config/arc-chain";

declare global {
  interface Window {
    ethereum?: Eip1193Provider & {
      on?: (event: string, listener: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
      request?: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function ConnectWalletButton() {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [usdcBalance, setUsdcBalance] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasWallet = typeof window !== "undefined" && Boolean(window.ethereum);
  const onArc = isArcTestnet(chainId);

  const syncWalletState = useCallback(async () => {
    if (!window.ethereum) {
      setAccount(null);
      setChainId(null);
      setUsdcBalance(null);
      return;
    }

    const provider = new BrowserProvider(window.ethereum);
    const network = await provider.getNetwork();
    const accounts = (await provider.send("eth_accounts", [])) as string[];
    const nextChainId = Number(network.chainId);
    const nextAccount = accounts[0] ?? null;

    setChainId(nextChainId);
    setAccount(nextAccount);

    if (nextAccount && isArcTestnet(nextChainId)) {
      const balance = await provider.getBalance(nextAccount);
      setUsdcBalance(formatUnits(balance, ARC_TESTNET.nativeCurrency.decimals));
      return;
    }

    setUsdcBalance(null);
  }, []);

  useEffect(() => {
    void syncWalletState().catch(() => {
      setError("Unable to read wallet state.");
    });

    if (!window.ethereum?.on || !window.ethereum?.removeListener) {
      return;
    }

    const handleAccountsChanged = (accounts: unknown) => {
      const nextAccount = Array.isArray(accounts) ? String(accounts[0] ?? "") : "";
      setAccount(nextAccount || null);
      setUsdcBalance(null);
      void syncWalletState();
    };

    const handleChainChanged = (nextChainId: unknown) => {
      if (typeof nextChainId === "string") {
        setChainId(Number.parseInt(nextChainId, 16));
        return;
      }

      void syncWalletState();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener?.("accountsChanged", handleAccountsChanged);
      window.ethereum?.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [syncWalletState]);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      setError("No EVM wallet detected. Install MetaMask or another compatible wallet.");
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = (await provider.send("eth_requestAccounts", [])) as string[];
      const network = await provider.getNetwork();
      const nextChainId = Number(network.chainId);
      const nextAccount = accounts[0] ?? null;

      setAccount(nextAccount);
      setChainId(nextChainId);

      if (nextAccount && isArcTestnet(nextChainId)) {
        const balance = await provider.getBalance(nextAccount);
        setUsdcBalance(formatUnits(balance, ARC_TESTNET.nativeCurrency.decimals));
      } else {
        setUsdcBalance(null);
      }
    } catch (connectError) {
      setError(connectError instanceof Error ? connectError.message : "Wallet connection failed.");
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const switchToArc = useCallback(async () => {
    if (!window.ethereum?.request) {
      setError("No EVM wallet detected.");
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: ARC_TESTNET.chainIdHex }]
      });
      await syncWalletState();
    } catch (switchError: unknown) {
      const errorCode =
        typeof switchError === "object" && switchError && "code" in switchError
          ? Number((switchError as { code?: number }).code)
          : undefined;

      if (errorCode === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: ARC_TESTNET.chainIdHex,
                chainName: ARC_TESTNET.chainName,
                rpcUrls: [ARC_TESTNET.rpcUrl],
                blockExplorerUrls: [ARC_TESTNET.blockExplorerUrl],
                nativeCurrency: ARC_TESTNET.nativeCurrency
              }
            ]
          });
          await syncWalletState();
          return;
        } catch (addError) {
          setError(addError instanceof Error ? addError.message : "Unable to add Arc Testnet to wallet.");
          return;
        }
      }

      setError(switchError instanceof Error ? switchError.message : "Unable to switch wallet network.");
    } finally {
      setIsConnecting(false);
    }
  }, [syncWalletState]);

  const label = useMemo(() => {
    if (!hasWallet) return "Install Wallet";
    if (!account) return isConnecting ? "Connecting..." : "Connect Wallet";
    if (!onArc) return "Switch to Arc";
    return shortenAddress(account);
  }, [account, hasWallet, isConnecting, onArc]);

  const formattedUsdcBalance = useMemo(() => {
    if (!usdcBalance) return null;

    const numericBalance = Number(usdcBalance);

    if (!Number.isFinite(numericBalance)) {
      return usdcBalance;
    }

    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 4
    }).format(numericBalance);
  }, [usdcBalance]);

  const handleClick = useCallback(async () => {
    if (!hasWallet) {
      window.open("https://metamask.io/", "_blank", "noopener,noreferrer");
      return;
    }

    if (!account) {
      await connectWallet();
      return;
    }

    if (!onArc) {
      await switchToArc();
    }
  }, [account, connectWallet, hasWallet, onArc, switchToArc]);

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        className="border border-[#163026] bg-[#163026] px-4 py-2 text-sm font-medium text-[#f7f7f2] transition hover:bg-[#284b3e] disabled:cursor-not-allowed disabled:opacity-70"
        disabled={isConnecting}
        onClick={() => void handleClick()}
        type="button"
      >
        {label}
      </button>
      <div className="text-right text-xs text-[#71877a]">
        {account ? (
          onArc ? (
            <span>
              Connected to Arc Testnet
              {formattedUsdcBalance ? ` · ${formattedUsdcBalance} ${ARC_TESTNET.nativeCurrency.symbol}` : ""}
            </span>
          ) : (
            <span>Wrong network. Switch to Arc Testnet.</span>
          )
        ) : (
          <span>Arc Testnet · Chain ID {ARC_TESTNET.chainId}</span>
        )}
      </div>
      {error ? <p className="max-w-52 text-right text-xs text-[#a23f3f]">{error}</p> : null}
    </div>
  );
}