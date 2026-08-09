"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BrowserProvider, Contract, formatUnits, isAddress, parseUnits } from "ethers";
import { QRCodeCanvas } from "qrcode.react";
import { ARC_TESTNET } from "@/lib/config/arc-chain";
import { BridgeKit } from "@circle-fin/bridge-kit";
import { createViemAdapterFromProvider } from "@circle-fin/adapter-viem-v2";
import { buildReceivePayload, buildTransferPreview, shortAddress as formatShortAddress } from "@/circle-bridge";

type ToolTab = "send" | "receive" | "bridge";

type BridgeChainValue = "Arc_Testnet" | "Arbitrum_Sepolia" | "Base_Sepolia" | "Ethereum_Sepolia" | "Optimism_Sepolia";

const bridgeChains = [
  {
    value: "Arc_Testnet",
    label: "Arc Testnet",
    chainId: 5042002,
    chainIdHex: "0x4CEF52",
    chainName: "Arc Testnet",
    rpcUrl: "https://rpc.testnet.arc.network",
    blockExplorerUrl: "https://testnet.arcscan.app",
    nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 }
  },
  {
    value: "Arbitrum_Sepolia",
    label: "Arbitrum Sepolia",
    chainId: 421613,
    chainIdHex: "0x66eeb",
    chainName: "Arbitrum Sepolia",
    rpcUrl: "https://arbitrum-sepolia.publicnode.com",
    blockExplorerUrl: "https://sepolia.arbiscan.io",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }
  },
  {
    value: "Base_Sepolia",
    label: "Base Sepolia",
    chainId: 84531,
    chainIdHex: "0x14827",
    chainName: "Base Sepolia",
    rpcUrl: "https://base-sepolia.publicnode.com",
    blockExplorerUrl: "https://explorer.base-sepolia.network",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }
  },
  {
    value: "Ethereum_Sepolia",
    label: "Ethereum Sepolia",
    chainId: 11155111,
    chainIdHex: "0xaa36a7",
    chainName: "Ethereum Sepolia",
    rpcUrl: "https://rpc.sepolia.org",
    blockExplorerUrl: "https://sepolia.etherscan.io",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }
  },
  {
    value: "Optimism_Sepolia",
    label: "OP Sepolia",
    chainId: 420,
    chainIdHex: "0x1a4",
    chainName: "Optimism Sepolia",
    rpcUrl: "https://sepolia.optimism.io",
    blockExplorerUrl: "https://sepolia-optimism.etherscan.io",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }
  }
] as const;

const kit = new BridgeKit();

const USDC_BALANCE_FETCHER_ADDRESS = "0x07865c6e87b9f70255377e024ace6630c1eaa37f";
const ERC20_ABI = ["function balanceOf(address owner) view returns (uint256)", "function decimals() view returns (uint8)"];

const normalizeChainId = (chainId: unknown): number | null => {
  if (typeof chainId === "number") return chainId;
  if (typeof chainId === "string") {
    if (chainId.toLowerCase().startsWith("0x")) {
      return Number.parseInt(chainId, 16);
    }
    const parsed = Number(chainId);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const faucetLinks = [
  { label: "Circle faucet (Base Sepolia / testnet USDC)", url: "https://faucet.circle.com" },
  { label: "Sepolia faucet (Ethereum / Arbitrum / Optimism Sepolia ETH)", url: "https://faucet.sepolia.dev" },
  { label: "Arc Testnet faucet info", url: "https://faucet.circle.com" }
] as const;

export function WalletTools() {
  const [tab, setTab] = useState<ToolTab>("send");
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [source, setSource] = useState<BridgeChainValue>("Arc_Testnet");
  const [destination, setDestination] = useState<BridgeChainValue>("Base_Sepolia");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [walletChainId, setWalletChainId] = useState<number | null>(null);
  const [sourceBalance, setSourceBalance] = useState<string | null>(null);
  const [sourceBalanceLoading, setSourceBalanceLoading] = useState(false);

  const selectedSource = bridgeChains.find((chain) => chain.value === source)!;
  const selectedDestination = bridgeChains.find((chain) => chain.value === destination)!;
  const walletOnSourceChain = walletChainId === selectedSource.chainId;

  const syncAccount = useCallback(async () => {
    if (!window.ethereum) {
      setAccount("");
      setWalletChainId(null);
      return;
    }

    const provider = new BrowserProvider(window.ethereum);
    const accounts = (await provider.send("eth_accounts", [])) as string[];
    const chainIdValue = await provider.send("eth_chainId", []);
    const chainId = normalizeChainId(chainIdValue);

    setAccount(accounts[0] ?? "");
    setWalletChainId(chainId);
  }, []);

  useEffect(() => {
    void syncAccount();
    const ethereum = window.ethereum;
    if (!ethereum?.on) return;

    const handleAccountsChanged = (accounts: unknown) => {
      const nextAccount = Array.isArray(accounts) ? String(accounts[0] ?? "") : "";
      setAccount(nextAccount);
      if (!nextAccount) setSourceBalance(null);
      void syncAccount();
    };

    const handleChainChanged = (nextChainId: unknown) => {
      const normalized = normalizeChainId(nextChainId);
      if (normalized !== null) {
        setWalletChainId(normalized);
      }
      void syncAccount();
    };

    ethereum.on("accountsChanged", handleAccountsChanged);
    ethereum.on("chainChanged", handleChainChanged);

    return () => {
      ethereum.removeListener?.("accountsChanged", handleAccountsChanged);
      ethereum.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [syncAccount]);

  useEffect(() => {
    let cancelled = false;

    const fetchBalance = async () => {
      setSourceBalance(null);
      if (!account || !window.ethereum || !walletOnSourceChain) {
        return;
      }

      setSourceBalanceLoading(true);
      try {
        const provider = new BrowserProvider(window.ethereum);

        // Show native balance for chains whose native currency is not USDC
        // or for Arc Testnet which uses native USDC-like balance.
        if (selectedSource.value === "Arc_Testnet" || selectedSource.nativeCurrency.symbol !== "USDC") {
          const balance = await provider.getBalance(account);
          if (!cancelled) {
            setSourceBalance(formatUnits(balance, selectedSource.nativeCurrency.decimals));
          }
          return;
        }

        // Otherwise attempt to read a token balance (USDC ERC-20 on that chain)
        const tokenContract = new Contract(USDC_BALANCE_FETCHER_ADDRESS, ERC20_ABI, provider);
        const [rawBalance, decimals] = await Promise.all([tokenContract.balanceOf(account), tokenContract.decimals()]);
        if (!cancelled) {
          setSourceBalance(formatUnits(rawBalance, decimals));
        }
      } catch {
        if (!cancelled) {
          setSourceBalance(null);
        }
      } finally {
        if (!cancelled) {
          setSourceBalanceLoading(false);
        }
      }
    };

    void fetchBalance();
    return () => {
      cancelled = true;
    };
  }, [account, selectedSource, walletOnSourceChain]);

  const validAmount = useMemo(() => /^\d+(\.\d{1,6})?$/.test(amount) && Number(amount) > 0, [amount]);
  const receivePayload = useMemo(() => buildReceivePayload(account, ARC_TESTNET.chainName), [account]);
  const transferPreview = useMemo(() => buildTransferPreview({ recipient, amount, networkName: tab === "bridge" ? selectedSource.label : ARC_TESTNET.chainName }), [amount, recipient, selectedSource.label, tab]);

  const requireWallet = async () => {
    if (!window.ethereum) throw new Error("No EVM wallet was found. Install or unlock MetaMask to continue.");
    const provider = new BrowserProvider(window.ethereum);
    const accounts = (await provider.send("eth_requestAccounts", [])) as string[];
    const address = accounts[0];
    if (!address) throw new Error("Connect a wallet to continue.");
    setAccount(address);
    const chainIdValue = await provider.send("eth_chainId", []);
    setWalletChainId(normalizeChainId(chainIdValue));
    return provider;
  };

  const handleWalletConnect = async () => {
    try {
      await requireWallet();
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to connect wallet.");
    }
  };

  const createBridgeAdapter = async () => {
    if (!window.ethereum) throw new Error("No EVM wallet provider found.");
    return await createViemAdapterFromProvider({ provider: window.ethereum as any });
  };

  const getRpcParams = (chain: typeof bridgeChains[number]) => ({
    chainId: chain.chainIdHex,
    chainName: chain.chainName,
    rpcUrls: [chain.rpcUrl],
    blockExplorerUrls: [chain.blockExplorerUrl],
    nativeCurrency: chain.nativeCurrency
  });

  const switchToSourceChain = async () => {
    if (!window.ethereum?.request) throw new Error("No EVM wallet detected.");
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: selectedSource.chainIdHex }]
      });
      setWalletChainId(selectedSource.chainId);
      await syncAccount();
    } catch (switchError: unknown) {
      const errorCode = typeof switchError === "object" && switchError && "code" in switchError
        ? Number((switchError as { code?: number }).code)
        : undefined;
      if (errorCode === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [getRpcParams(selectedSource)]
          });
          await syncAccount();
          return;
        } catch (addError) {
          throw addError instanceof Error ? addError : new Error("Unable to add the selected source chain to your wallet.");
        }
      }
      throw switchError instanceof Error ? switchError : new Error("Unable to switch wallet network.");
    }
  };

  const openFaucet = (url: string) => {
    window.open(url, "_blank", "noreferrer");
  };

  const bridge = async (estimateOnly: boolean) => {
    if (!validAmount || !isAddress(recipient)) return setStatus("Enter a valid destination address and USDC amount.");
    if (source === destination) return setStatus("Source and destination cannot be the same network.");
    setBusy(true);
    setStatus("");

    try {
      const provider = await requireWallet();
      const network = await provider.getNetwork();
      const currentChainId = normalizeChainId(network.chainId);
      // Ensure local wallet chain state reflects the provider's network immediately
      setWalletChainId(currentChainId);
      if (currentChainId !== selectedSource.chainId) {
        throw new Error(`Switch your wallet to ${selectedSource.label} before bridging.`);
      }

      const adapter = await createBridgeAdapter();
      const params = {
        from: { adapter, chain: source as string },
        to: { adapter, chain: destination as string, recipientAddress: recipient },
        amount
      };

      if (estimateOnly) {
        const estimate = await kit.estimate(params as any);
        const feeValue = (estimate as any).fees ?? (estimate as any).fee ?? "unknown";
        const gasValue = (estimate as any).gasFees ?? "unknown";
        setStatus(`Fee estimate complete for ${selectedSource.label} → ${selectedDestination.label}. Fees: ${typeof feeValue === "string" ? feeValue : JSON.stringify(feeValue)}. Gas: ${typeof gasValue === "string" ? gasValue : JSON.stringify(gasValue)}.`);
        return;
      }

      const result = await kit.bridge(params as any);
      if ((result as any).state === "success") {
        const successMsg = `Bridge successful from ${selectedSource.label} to ${selectedDestination.label}.`;
        const extra = (result as any).steps ? ` Result steps: ${(result as any).steps.filter((step: any) => step.state === "success").length} successful.` : "";
        setStatus(successMsg + extra);
        setAmount("");
        setRecipient("");
        void syncAccount();
        return;
      }

      const errorMessage = (result as any).error ?? (result as any).message ?? JSON.stringify(result);
      setStatus(`Bridge failed: ${errorMessage}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to complete the bridge.");
    } finally {
      setBusy(false);
    }
  };

  const currentChain = bridgeChains.find((chain) => chain.chainId === walletChainId);
  const sourceBalanceLabel = `${selectedSource.label} balance`;
  const sourceBalanceDisplay = sourceBalanceLoading
    ? "Loading..."
    : sourceBalance !== null
      ? `${sourceBalance} ${selectedSource.nativeCurrency.symbol}`
      : walletOnSourceChain
        ? "No balance available"
        : walletChainId !== null
          ? `Connected to ${currentChain?.label ?? `chainId ${walletChainId}`}. Switch wallet to ${selectedSource.label} to view balance.`
          : `Switch wallet to ${selectedSource.label} to view balance.`;

  return <main className="mx-auto max-w-3xl space-y-7 pb-10">
    <section className="rounded-[20px] border border-[#e5e7eb] bg-white p-6 text-[#1d2027] shadow-[0_14px_32px_rgba(24,27,35,.06)] sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[.18em] text-[#7478bc]">Circle Bridge Kit</p>
          <h1 className="mt-3 text-3xl font-medium">Move USDC with confidence</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#747984]">Send native Arc USDC, share a receive address, or bridge testnet USDC cross-chain through Circle CCTP with Orbit forwarding.</p>
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-[#d8dfd6] bg-[#f7faff] p-4 text-sm text-[#102a43]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Faucet access for supported testnets</p>
            <p className="mt-2 text-sm text-[#334e68]">Use these quick links to access testnet faucets for Base Sepolia, Ethereum Sepolia, Arbitrum Sepolia, Optimism Sepolia, and Arc Testnet.</p>
          </div>
          <button className="pi-button px-4 py-2.5 text-sm" onClick={() => void handleWalletConnect()} type="button">{account ? "Refresh wallet" : "Connect wallet"}</button>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {faucetLinks.map((link) => <button key={link.label} className="rounded-lg border border-[#cfe7ff] bg-white px-3 py-2 text-left text-sm font-medium text-[#0b4f8f] shadow-sm transition hover:bg-[#eef7ff]" onClick={() => openFaucet(link.url)} type="button">{link.label}</button>)}
        </div>
        {account ? <p className="mt-4 text-sm text-[#334e68]">Connected: {formatShortAddress(account)} · Current chain: {bridgeChains.find((chain) => chain.chainId === walletChainId)?.label ?? `chain ${walletChainId}`}</p> : null}
      </div>
    </section>

    <section className="overflow-hidden rounded-[20px] border border-[#e5e7eb] bg-white shadow-[0_14px_32px_rgba(24,27,35,.06)]">
      <div className="flex border-b border-[#eceef1] bg-[#fafafb] p-2">
        {(["send", "receive", "bridge"] as ToolTab[]).map((item) => <button className={`flex-1 rounded-xl px-3 py-3 text-sm font-semibold capitalize transition ${tab === item ? "border border-[#e0e2e7] bg-white text-[#20232a] shadow-sm" : "text-[#747984] hover:bg-white hover:text-[#5656d9]"}`} key={item} onClick={() => { setTab(item); setStatus(""); }} type="button">{item === "bridge" ? "Swap / Bridge" : item}</button>)}
      </div>
      <div className="p-5 sm:p-7">
        {tab === "receive" ? <div><h2 className="text-xl font-semibold">Receive Arc USDC</h2><p className="mt-2 text-sm text-[#607168]">Use this address only for assets on Arc Testnet.</p>{receivePayload ? <div className="mt-5 space-y-3 border border-[#b9c8b8] bg-white p-4"><div className="flex items-center gap-3"><code className="min-w-0 flex-1 truncate text-sm">{receivePayload.address}</code><button className="border border-[#163026] px-3 py-2 text-xs font-semibold" onClick={() => void copyAddress()} type="button">{copied ? "Copied" : "Copy"}</button></div><p className="text-xs text-[#607168]">Share this address with anyone sending funds to your Arc wallet.</p></div> : <p className="mt-5 border border-dashed border-[#b9c8b8] p-4 text-sm text-[#607168]">Connect your wallet from the header to reveal your receive address.</p>}</div> : <div className="space-y-5">
          <div><h2 className="text-xl font-semibold">{tab === "send" ? "Send Arc USDC" : "Bridge USDC to another testnet"}</h2><p className="mt-2 text-sm text-[#607168]">{tab === "send" ? "Transfers native USDC on Arc Testnet." : "Circle Bridge Kit estimates fees first, then executes a CCTP transfer with Circle handling destination minting."}</p></div>
          {tab === "bridge" ? <div className="grid gap-4 md:grid-cols-2"><label className="block text-sm font-medium">Source network<select className="app-input mt-2 w-full" onChange={(event) => setSource(event.target.value as BridgeChainValue)} value={source}>{bridgeChains.map((chain) => <option key={chain.value} value={chain.value}>{chain.label}</option>)}</select></label><label className="block text-sm font-medium">Destination network<select className="app-input mt-2 w-full" onChange={(event) => setDestination(event.target.value as BridgeChainValue)} value={destination}>{bridgeChains.map((chain) => <option key={chain.value} value={chain.value}>{chain.label}</option>)}</select></label></div> : null}
          {tab === "bridge" ? <div className="rounded border border-[#d8dfd6] bg-[#f7f7f2] p-3 text-sm text-[#35674e]"><p className="font-semibold">{sourceBalanceLabel}</p><p>{sourceBalanceDisplay}</p></div> : null}
          {tab === "bridge" && !walletOnSourceChain && account ? <div className="text-sm text-[#92400e]"><p className="mb-2">Your wallet is connected but not on the selected source network.</p><button className="pi-button px-4 py-2.5 text-sm" disabled={busy} onClick={() => void switchToSourceChain()} type="button">Switch to {selectedSource.label}</button></div> : null}
          <label className="block text-sm font-medium">Recipient address<input className="app-input mt-2 w-full font-mono text-sm" onChange={(event) => setRecipient(event.target.value.trim())} placeholder="0x…" value={recipient} /></label>
          <label className="block text-sm font-medium">Amount<input className="app-input mt-2 w-full" inputMode="decimal" onChange={(event) => setAmount(event.target.value)} placeholder="0.00" value={amount} /></label>
          {transferPreview ? <div className="rounded border border-[#d8dfd6] bg-[#f7f7f2] p-3 text-sm text-[#35674e]">{transferPreview.preview}</div> : null}
          <div className="flex flex-wrap gap-3">{tab === "send" ? <button className="pi-button px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50" disabled={busy} onClick={() => void sendUsdc()} type="button">{busy ? "Submitting…" : "Send USDC"}</button> : <><button className="pi-button px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50" disabled={busy || !account || !validAmount || source === destination} onClick={() => void bridge(true)} type="button">Estimate fee</button><button className="pi-button px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50" disabled={busy || !account || !validAmount || source === destination || !walletOnSourceChain} onClick={() => void bridge(false)} type="button">{busy ? "Bridging…" : "Bridge USDC"}</button></>}</div>
          {tab === "bridge" && source === destination ? <p className="text-sm text-[#b91c1c]">Source and destination networks must differ.</p> : null}
        </div>}
        {status ? <p className="mt-5 break-words border border-[#b9c8b8] bg-[#e9eee5] p-3 text-sm text-[#163026]">{status}</p> : null}
           {account ? <p className="mt-5 text-xs text-[#607168]">Connected wallet: {formatShortAddress(account)}</p> : null}
           {account && (
             <div className="mt-4 flex flex-col items-center">
               <p className="text-sm font-medium mb-2">Your Arc Address QR Code</p>
               <QRCodeCanvas value={account} size={128} level="H" includeMargin={true} />
             </div>
           )}
      </div>
    </section>
  </main>;
}
