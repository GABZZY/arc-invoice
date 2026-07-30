"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BrowserProvider, isAddress, parseUnits } from "ethers";
import { QRCodeCanvas } from "qrcode.react";
import { ARC_TESTNET } from "@/lib/config/arc-chain";
import { buildReceivePayload, buildTransferPreview, shortAddress as formatShortAddress } from "@/circle-bridge";

type ToolTab = "send" | "receive" | "bridge";

const destinations = [
  { value: "Base_Sepolia", label: "Base Sepolia" },
  { value: "Arbitrum_Sepolia", label: "Arbitrum Sepolia" },
  { value: "Ethereum_Sepolia", label: "Ethereum Sepolia" },
  { value: "Optimism_Sepolia", label: "OP Sepolia" }
] as const;

export function WalletTools() {
  const [tab, setTab] = useState<ToolTab>("send");
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [destination, setDestination] = useState<(typeof destinations)[number]["value"]>("Base_Sepolia");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const syncAccount = useCallback(async () => {
    if (!window.ethereum) return setAccount("");
    const provider = new BrowserProvider(window.ethereum);
    const accounts = (await provider.send("eth_accounts", [])) as string[];
    setAccount(accounts[0] ?? "");
  }, []);

  useEffect(() => {
    void syncAccount();
    window.ethereum?.on?.("accountsChanged", syncAccount);
    return () => window.ethereum?.removeListener?.("accountsChanged", syncAccount);
  }, [syncAccount]);

  const validAmount = useMemo(() => /^\d+(\.\d{1,6})?$/.test(amount) && Number(amount) > 0, [amount]);
  const receivePayload = useMemo(() => buildReceivePayload(account, ARC_TESTNET.chainName), [account]);
  const transferPreview = useMemo(() => buildTransferPreview({ recipient, amount, networkName: ARC_TESTNET.chainName }), [amount, recipient]);

  const requireWallet = async () => {
    if (!window.ethereum) throw new Error("No EVM wallet was found. Install or unlock MetaMask to continue.");
    const provider = new BrowserProvider(window.ethereum);
    const accounts = (await provider.send("eth_requestAccounts", [])) as string[];
    const address = accounts[0];
    if (!address) throw new Error("Connect a wallet to continue.");
    setAccount(address);
    return provider;
  };

  const sendUsdc = async () => {
    if (!validAmount || !isAddress(recipient)) return setStatus("Enter a valid recipient address and USDC amount.");
    setBusy(true); setStatus("");
    try {
      const provider = await requireWallet();
      const network = await provider.getNetwork();
      if (Number(network.chainId) !== ARC_TESTNET.chainId) throw new Error("Switch your wallet to Arc Testnet before sending.");
      const signer = await provider.getSigner();
      const tx = await signer.sendTransaction({ to: recipient, value: parseUnits(amount, 18) });
      setStatus(`Transaction submitted: ${tx.hash}`);
      setRecipient("");
      setAmount("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to send USDC.");
    } finally { setBusy(false); }
  };

  const bridge = async (estimateOnly: boolean) => {
    if (!validAmount || !isAddress(recipient)) return setStatus("Enter a valid destination address and USDC amount.");
    setBusy(true); setStatus("");
    try {
      await requireWallet();
      setStatus(estimateOnly
        ? `Bridge fee estimates for ${destination} require a Circle Bridge Kit API configuration. Send and receive functions remain available.`
        : `Cross-chain bridging to ${destination} is not configured for this deployment yet. Connect Circle Bridge Kit credentials before submitting a bridge.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to prepare the bridge.");
    } finally { setBusy(false); }
  };

  const copyAddress = async () => {
    if (!receivePayload?.address) return;
    await navigator.clipboard.writeText(receivePayload.address);
    setCopied(true); window.setTimeout(() => setCopied(false), 1500);
  };

  return <main className="mx-auto max-w-3xl space-y-7 pb-10">
    <section className="rounded-[20px] border border-[#e5e7eb] bg-white p-6 text-[#1d2027] shadow-[0_14px_32px_rgba(24,27,35,.06)] sm:p-8">
      <p className="text-xs font-medium uppercase tracking-[.18em] text-[#7478bc]">Circle Bridge Kit</p>
      <h1 className="mt-3 text-3xl font-medium">Move USDC with confidence</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#747984]">Send native Arc USDC, share a receive address, or bridge testnet USDC cross-chain through Circle CCTP with Orbit forwarding.</p>
    </section>

    <section className="overflow-hidden rounded-[20px] border border-[#e5e7eb] bg-white shadow-[0_14px_32px_rgba(24,27,35,.06)]">
      <div className="flex border-b border-[#eceef1] bg-[#fafafb] p-2">
        {(["send", "receive", "bridge"] as ToolTab[]).map((item) => <button className={`flex-1 rounded-xl px-3 py-3 text-sm font-semibold capitalize transition ${tab === item ? "border border-[#e0e2e7] bg-white text-[#20232a] shadow-sm" : "text-[#747984] hover:bg-white hover:text-[#5656d9]"}`} key={item} onClick={() => { setTab(item); setStatus(""); }} type="button">{item === "bridge" ? "Swap / Bridge" : item}</button>)}
      </div>
      <div className="p-5 sm:p-7">
        {tab === "receive" ? <div><h2 className="text-xl font-semibold">Receive Arc USDC</h2><p className="mt-2 text-sm text-[#607168]">Use this address only for assets on Arc Testnet.</p>{receivePayload ? <div className="mt-5 space-y-3 border border-[#b9c8b8] bg-white p-4"><div className="flex items-center gap-3"><code className="min-w-0 flex-1 truncate text-sm">{receivePayload.address}</code><button className="border border-[#163026] px-3 py-2 text-xs font-semibold" onClick={() => void copyAddress()} type="button">{copied ? "Copied" : "Copy"}</button></div><p className="text-xs text-[#607168]">Share this address with anyone sending funds to your Arc wallet.</p></div> : <p className="mt-5 border border-dashed border-[#b9c8b8] p-4 text-sm text-[#607168]">Connect your wallet from the header to reveal your receive address.</p>}</div> : <div className="space-y-5">
          <div><h2 className="text-xl font-semibold">{tab === "send" ? "Send Arc USDC" : "Bridge USDC to another testnet"}</h2><p className="mt-2 text-sm text-[#607168]">{tab === "send" ? "Transfers native USDC on Arc Testnet." : "Circle Bridge Kit estimates fees first, then executes a CCTP transfer with Circle handling destination minting."}</p></div>
          {tab === "bridge" ? <label className="block text-sm font-medium">Destination network<select className="app-input mt-2 w-full" onChange={(event) => setDestination(event.target.value as typeof destination)} value={destination}>{destinations.map((chain) => <option key={chain.value} value={chain.value}>{chain.label}</option>)}</select></label> : null}
          <label className="block text-sm font-medium">Recipient address<input className="app-input mt-2 w-full font-mono text-sm" onChange={(event) => setRecipient(event.target.value.trim())} placeholder="0x…" value={recipient} /></label>
          <label className="block text-sm font-medium">Amount (USDC)<input className="app-input mt-2 w-full" inputMode="decimal" onChange={(event) => setAmount(event.target.value)} placeholder="0.00" value={amount} /></label>
          {transferPreview ? <div className="rounded border border-[#d8dfd6] bg-[#f7f7f2] p-3 text-sm text-[#35674e]">{transferPreview.preview}</div> : null}
          <div className="flex flex-wrap gap-3">{tab === "send" ? <button className="pi-button px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50" disabled={busy} onClick={() => void sendUsdc()} type="button">{busy ? "Submitting…" : "Send USDC"}</button> : <><button className="pi-button px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50" disabled={busy} onClick={() => void bridge(true)} type="button">Estimate fee</button><button className="pi-button px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50" disabled={busy} onClick={() => void bridge(false)} type="button">{busy ? "Bridging…" : "Bridge USDC"}</button></>}</div>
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
