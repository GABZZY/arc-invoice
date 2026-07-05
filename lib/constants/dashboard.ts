export const dashboardMetrics = [
  {
    label: "Total revenue",
    value: "$82,440",
    description: "USDC settled across paid invoices and completed payment plans."
  },
  {
    label: "Outstanding invoices",
    value: "14",
    description: "Draft, sent, and pending invoices awaiting onchain settlement."
  },
  {
    label: "Vault balance",
    value: "$24,100",
    description: "USDC assigned to merchant savings vaults with lock timers."
  },
  {
    label: "Recurring schedules",
    value: "9",
    description: "Active subscriptions and installment plans queued for renewal."
  }
] as const;
