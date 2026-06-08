# StellarLend

Peer-to-peer XLM loan requests on Stellar testnet — connect Freighter, sign on-chain, and verify every application on Stellar Expert.

## Problem

Many Filipinos — sari-sari store owners, freelancers, and students — rely on informal lending because traditional banks require heavy paperwork, collateral, and long approval times. There is no simple, transparent way to request a small loan and leave a verifiable record that both borrower and lender can audit.

StellarLend gives everyday users a lightweight loan application flow: connect a wallet, submit a signed Stellar transaction, and track requests with on-chain proof — without needing a bank account or complex DeFi setup.

## How It Works

1. **Connect** — Install [Freighter](https://freighter.app), switch to **Test Net**, and connect your wallet.
2. **Fund** — Click **Fund with Friendbot** to receive free testnet XLM (if your account is unfunded).
3. **Apply** — Fill in the lender address, loan amount (XLM), duration, and purpose. Sign the anchor transaction in Freighter.
4. **Verify** — The app records your request on-chain via a minimal self-payment (0.0000001 XLM) with a text memo — not the loan principal. View it on [Stellar Expert](https://stellar.expert/explorer/testnet).
5. **Track** — Open **My Loans** to see all applications, update status (pending / approved / rejected), and re-open Stellar Expert links.

## How It Uses Stellar

| Primitive | Usage |
|-----------|--------|
| **Freighter wallet** | Connect, sign classic and Soroban transactions |
| **Horizon (classic)** | Load accounts, read XLM/USDC balances, submit payments |
| **XLM self-payments** | Loan applications anchored via minimal self-payment (`0.0000001 XLM`) |
| **Text memos** | Loan amount and duration encoded in `Memo.text` (on-chain metadata) |
| **Friendbot** | Fund unfunded testnet accounts |
| **Trustlines** | Support for Circle testnet USDC (`changeTrust`) |
| **Soroban RPC** | Simulate, assemble, submit, and poll smart-contract transactions |
| **Soroban contract** | Savings Goal contract (`init`, `contribute`, `get_state`) deployed on testnet |
| **Stellar Expert** | On-chain verification for every loan transaction |

**Why Stellar?** Fast (~5s) settlement, sub-cent fees, and native wallet support make it practical for micro-loans and everyday payments — especially for users who are unbanked or underbanked in the Philippines.

## Track

**Track 2 — Financial Inclusion & Everyday Payments**

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Stellar SDK:** `@stellar/stellar-sdk` v15.1.0
- **Wallet:** `@stellar/freighter-api` v6.0.1
- **Network:** Stellar Testnet
- **Styling:** Tailwind CSS 4
- **Language:** TypeScript 5

## Setup & Run

**Prerequisites**

- [Node.js](https://nodejs.org/) 18 or later
- [Freighter browser extension](https://freighter.app) set to **Test Net**

**Steps**

```bash
git clone https://github.com/MrStorger/StellarLend.git
cd StellarLend
npm install
```

Create a `.env.local` file in the project root (or copy from `.env.example`):

```env
NEXT_PUBLIC_HORIZON_URL=https://horizon-testnet.stellar.org
NEXT_PUBLIC_SOROBAN_RPC=https://soroban-testnet.stellar.org
NEXT_PUBLIC_USDC_ISSUER=GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5
NEXT_PUBLIC_CONTRACT_ID=CCYWJCWD2SFMSEHPVHLL3IOAA5BPUFMYSAHYO4OFWJK5HVNJMJRSEWGC
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), connect Freighter, fund your account, and submit a loan application.

## Network Details

- **Network:** Testnet
- **Horizon URL:** `https://horizon-testnet.stellar.org`
- **Soroban RPC URL:** `https://soroban-testnet.stellar.org`
- **Soroban Contract ID (Savings Goal):** `CCYWJCWD2SFMSEHPVHLL3IOAA5BPUFMYSAHYO4OFWJK5HVNJMJRSEWGC`
- **USDC testnet issuer (Circle):** `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`

## Team

- [Alexander Cajurao] — @MrStorger


## License

MIT
