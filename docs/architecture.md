# ArcInvoice Pro Architecture

ArcInvoice Pro is structured as a stablecoin-native billing platform for Arc.

## Principles

- Use USDC as the settlement currency for merchant accounting.
- Keep blockchain contracts, frontend, and service orchestration separated.
- Treat privacy as an abstraction layer until Arc confidential transfers become available.
- Support multi-token payer experiences through swap routing into USDC.

## Modules

- `app/`: Next.js app router pages and API routes.
- `components/`: Reusable UI building blocks.
- `services/`: Domain services for invoices, payments, swaps, subscriptions, privacy, and vaults.
- `contracts/`: Solidity contracts for invoice registry and settlement workflows.
- `prisma/`: Persistence schema for offchain metadata and reporting.
- `tests/`: Placeholder for contract, API, and UI test suites.
