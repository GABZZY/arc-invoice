import { parseUnits } from "ethers";

export function shortAddress(address, visibleChars = 6) {
  if (!address || address.length <= visibleChars * 2 + 1) {
    return address;
  }

  return `${address.slice(0, visibleChars)}…${address.slice(-4)}`;
}

export function buildTransferRequest({ recipient, amount }) {
  if (!recipient || !amount) {
    return null;
  }

  const normalizedAmount = Number(amount);
  if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
    return null;
  }

  return {
    to: recipient,
    value: parseUnits(String(normalizedAmount), 18),
    amount: normalizedAmount.toFixed(6),
    summary: `Send ${normalizedAmount.toFixed(6)} USDC to ${recipient}`
  };
}

export function buildReceivePayload(address, networkName = "Arc Testnet") {
  if (!address) {
    return null;
  }

  return {
    address,
    networkName,
    shareText: `Receive USDC on ${networkName}: ${address}`
  };
}

export function buildTransferPreview({ recipient, amount, networkName = "Arc Testnet" }) {
  const request = buildTransferRequest({ recipient, amount });

  if (!request) {
    return null;
  }

  return {
    ...request,
    networkName,
    preview: `Prepared transfer on ${networkName} · ${request.summary}`
  };
}
