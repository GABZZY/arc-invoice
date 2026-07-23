"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BrowserProvider, isAddress, parseUnits } from "ethers";
import { ArcTestnet, BridgeKit, type BridgeChainIdentifier } from "@circle-fin/bridge-kit";
import { createViemAdapterFromProvider } from "@circle-fin/adapter-viem-v2";
import { ARC_TESTNET } from "@/lib/config/arc-chain";
import { buildReceivePayload, buildTransferPreview, shortAddress as formatShortAddress } from "@/circle-bridge";

type ToolTab = "send" | "receive" | "bridge";

const destinations = [
  { value: "Base_Sepolia", label: "Base Sepolia" },
  { value: "Arbitrum_Sepolia", label: "Arbitrum Sepolia" },
  { value: "Ethereum_Sepolia", label: "Ethereum Sepolia" },
  { value: "Optimism_Sepolia", label: "OP Sepolia" }
] as const satisfies readonly { value: BridgeChainIdentifier; label: string }[];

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
      // The app's wallet type intentionally supports several injected providers;
      // Bridge Kit validates the EIP-1193 implementation at runtime.
      const adapter = await createViemAdapterFromProvider({ provider: window.ethereum! as never });
      const kit = new BridgeKit();
      const params = {
        from: { adapter, chain: ArcTestnet },
        to: { recipientAddress: recipient, chain: destination, useForwarder: true as const },
        amount,
        token: "USDC" as const,
        config: { transferSpeed: "FAST" as const }
      };
      if (estimateOnly) {
        const estimate = await kit.estimate(params);
        const protocolFees = estimate.fees
          .map((fee) => fee.amount)
          .filter((fee): fee is string => fee !== null);
        setStatus(protocolFees.length
          ? `Estimated protocol fees: ${protocolFees.join(" + ")} USDC. Gas fees may apply separately; review the route, then submit the bridge.`
          : "No protocol fee estimate is available for this route. Gas fees may apply separately; review the route, then submit the bridge.");
      } else {
        const result = await kit.bridge(params);
        setStatus(result.state === "success" ? "Bridge completed successfully." : `Bridge ${result.state}. Check your wallet and transaction history for progress.`);
      }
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
    <section className="border border-[#285141] bg-[#163026] p-6 text-[#f7f7f2] shadow-[10px_12px_0_rgba(20,35,31,0.12)] sm:p-8">
      <p className="text-xs font-medium uppercase tracking-[.18em] text-[#b8d87e]">Circle Bridge Kit</p>
      <h1 className="mt-3 text-3xl font-medium">Move USDC with confidence</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#c8d3cc]">Send native Arc USDC, share a receive address, or bridge testnet USDC cross-chain through Circle CCTP with Orbit forwarding.</p>
    </section>

    <section className="border border-[#c9d1c8] bg-[#fbfcf8] shadow-[8px_10px_0_rgba(20,35,31,0.08)]">
      <div className="flex border-b border-[#d8dfd6]">
        {(["send", "receive", "bridge"] as ToolTab[]).map((item) => <button className={`flex-1 px-3 py-3 text-sm font-medium capitalize ${tab === item ? "bg-[#163026] text-white" : "text-[#547065] hover:bg-[#e9eee5]"}`} key={item} onClick={() => { setTab(item); setStatus(""); }} type="button">{item === "bridge" ? "Swap / Bridge" : item}</button>)}
      </div>
      <div className="p-5 sm:p-7">
        {tab === "receive" ? <div><h2 className="text-xl font-semibold">Receive Arc USDC</h2><p className="mt-2 text-sm text-[#607168]">Use this address only for assets on Arc Testnet.</p>{receivePayload ? <div className="mt-5 space-y-3 border border-[#b9c8b8] bg-white p-4"><div className="flex items-center gap-3"><code className="min-w-0 flex-1 truncate text-sm">{receivePayload.address}</code><button className="border border-[#163026] px-3 py-2 text-xs font-semibold" onClick={() => void copyAddress()} type="button">{copied ? "Copied" : "Copy"}</button></div><p className="text-xs text-[#607168]">Share this address with anyone sending funds to your Arc wallet.</p></div> : <p className="mt-5 border border-dashed border-[#b9c8b8] p-4 text-sm text-[#607168]">Connect your wallet from the header to reveal your receive address.</p>}</div> : <div className="space-y-5">
          <div><h2 className="text-xl font-semibold">{tab === "send" ? "Send Arc USDC" : "Bridge USDC to another testnet"}</h2><p className="mt-2 text-sm text-[#607168]">{tab === "send" ? "Transfers native USDC on Arc Testnet." : "Circle Bridge Kit estimates fees first, then executes a CCTP transfer with Circle handling destination minting."}</p></div>
          {tab === "bridge" ? <label className="block text-sm font-medium">Destination network<select className="mt-2 w-full border border-[#b9c8b8] bg-white px-3 py-2.5" onChange={(event) => setDestination(event.target.value as typeof destination)} value={destination}>{destinations.map((chain) => <option key={chain.value} value={chain.value}>{chain.label}</option>)}</select></label> : null}
          <label className="block text-sm font-medium">Recipient address<input className="mt-2 w-full border border-[#b9c8b8] bg-white px-3 py-2.5 font-mono text-sm" onChange={(event) => setRecipient(event.target.value.trim())} placeholder="0x…" value={recipient} /></label>
          <label className="block text-sm font-medium">Amount (USDC)<input className="mt-2 w-full border border-[#b9c8b8] bg-white px-3 py-2.5" inputMode="decimal" onChange={(event) => setAmount(event.target.value)} placeholder="0.00" value={amount} /></label>
          {transferPreview ? <div className="rounded border border-[#d8dfd6] bg-[#f7f7f2] p-3 text-sm text-[#35674e]">{transferPreview.preview}</div> : null}
          <div className="flex flex-wrap gap-3">{tab === "send" ? <button className="bg-[#163026] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50" disabled={busy} onClick={() => void sendUsdc()} type="button">{busy ? "Submitting…" : "Send USDC"}</button> : <><button className="border border-[#163026] px-4 py-2.5 text-sm font-semibold" disabled={busy} onClick={() => void bridge(true)} type="button">Estimate fee</button><button className="bg-[#163026] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50" disabled={busy} onClick={() => void bridge(false)} type="button">{busy ? "Bridging…" : "Bridge USDC"}</button></>}</div>
        </div>}
        {status ? <p className="mt-5 break-words border border-[#b9c8b8] bg-[#e9eee5] p-3 text-sm text-[#163026]">{status}</p> : null}
        {account ? <p className="mt-5 text-xs text-[#607168]">Connected wallet: {formatShortAddress(account)}</p> : null}
      </div>
    </section>
  </main>;
}