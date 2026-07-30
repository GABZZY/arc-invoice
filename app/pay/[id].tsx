"use client";
import { useEffect, useState } from "react";
import { ARC_TESTNET } from "@/lib/config/arc-chain";
import { useWallet } from "@/hooks/useWallet";

const [invoiceId, setInvoiceId] = useState("");
const [usdcAmount, setUsdcAmount] = useState("");

useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  setInvoiceId(urlParams.get("id") || "");
}, []);

const handleSendUsdc = async () => {
  if (!invoiceId) return;
  
  // Connect to wallet and send USDC
  const wallet = await useWallet();
  if (!wallet) {
    alert("Please connect your wallet first");
    return;
  }
  
  // Simulate sending USDC to Arc testnet
  const transaction = {
    to: ARC_TESTNET.arcUsdcAddress, // Should be from invoice details
    amount: usdcAmount,
    chainId: ARC_TESTNET.chainId
  };
  
  // In a real implementation, this would call a wallet provider
  console.log("Sending USDC transaction:", transaction);
  alert("USDC sent successfully!");
};

return (
  <div>
    <h1>Payment for Invoice {invoiceId}</h1>
    <input 
      type="number" 
      value={usdcAmount} 
      onChange={(e) => setUsdcAmount(e.target.value)} 
      placeholder="Enter USDC amount"
    />
    <button onClick={handleSendUsdc}>Send USDC</button>
  </div>
);