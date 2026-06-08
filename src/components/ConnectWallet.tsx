'use client';
import { useState } from 'react';
import type { WalletState } from '@/hooks/useWallet';

export default function ConnectWallet({
  publicKey,
  connecting,
  error,
  connect,
  disconnect,
}: WalletState) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!publicKey) return;
    await navigator.clipboard.writeText(publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (publicKey) {
    return (
      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1.5 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Connected
        </div>
        <button
          type="button"
          onClick={copy}
          title="Copy full address"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-700 shadow-sm transition-colors hover:border-indigo-200 hover:bg-indigo-50 sm:text-sm"
        >
          {copied ? 'Copied!' : `${publicKey.slice(0, 4)}…${publicKey.slice(-4)}`}
        </button>
        <button
          type="button"
          onClick={disconnect}
          className="rounded-lg px-2 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="text-right">
      <button
        type="button"
        onClick={connect}
        disabled={connecting}
        className="btn-primary px-4 py-2 text-sm shadow-md shadow-indigo-500/15"
      >
        <FreighterIcon />
        {connecting ? 'Connecting…' : 'Connect Freighter'}
      </button>
      {error && (
        <p className="mt-2 max-w-[220px] text-right text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}

function FreighterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
