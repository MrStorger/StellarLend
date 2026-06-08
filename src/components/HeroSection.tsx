'use client';
import Link from 'next/link';
import type { WalletState } from '@/hooks/useWallet';

export default function HeroSection({ wallet }: { wallet: WalletState }) {
  const { publicKey, connecting, connect } = wallet;

  if (publicKey || connecting) return null;

  return (
    <section className="card-elevated relative mb-8 overflow-hidden p-8 sm:p-10">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-to-br from-indigo-400/20 to-violet-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-sky-400/10 blur-3xl" />

      <div className="relative max-w-2xl">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-100">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500" />
          Stellar Testnet · Freighter Required
        </span>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Borrow on Stellar.
          <span className="block bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">
            Sign. Submit. Track.
          </span>
        </h1>

        <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
          Request XLM loans secured by the Stellar blockchain. Connect your
          Freighter wallet, submit on-chain transactions, and verify every
          payment on Stellar Expert.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={connect}
            disabled={connecting}
            className="btn-primary px-6 py-3 text-base shadow-lg shadow-indigo-500/20"
          >
            <FreighterIcon />
            {connecting ? 'Connecting…' : 'Connect Freighter Wallet'}
          </button>
          <Link href="/loans" className="btn-secondary py-3">
            View loan history
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            { step: '01', title: 'Connect', desc: 'Link Freighter on Test Net' },
            { step: '02', title: 'Apply', desc: 'Submit your loan request on-chain' },
            { step: '03', title: 'Track', desc: 'Monitor status on Stellar Expert' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="rounded-lg border border-slate-100 bg-slate-50/80 p-4">
              <p className="text-xs font-bold text-indigo-500">{step}</p>
              <p className="mt-1 font-semibold text-slate-900">{title}</p>
              <p className="mt-0.5 text-sm text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FreighterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
