'use client';
import { useState } from 'react';
import { fundTestnetAccount } from '@/lib/stellar';
import BalanceCard from '@/components/BalanceCard';

export default function WalletPanel({
  publicKey,
  refreshKey,
  onRefresh,
}: {
  publicKey: string;
  refreshKey: number;
  onRefresh: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fund = async () => {
    setLoading(true);
    setError('');
    try {
      await fundTestnetAccount(publicKey);
      onRefresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Funding failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-indigo-50/50 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Your Wallet
            </p>
            <p className="mt-0.5 text-sm text-slate-600">Freighter · Testnet</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="p-5">
        <BalanceCard publicKey={publicKey} refreshKey={refreshKey} embedded />

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fund}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-600 disabled:opacity-50"
          >
            {loading ? 'Funding…' : 'Fund with Friendbot'}
          </button>
          <p className="text-xs text-slate-500">
            Get free testnet XLM to submit loan requests
          </p>
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}
