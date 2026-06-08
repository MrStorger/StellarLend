'use client';
import { useState, useEffect } from 'react';
import { fetchBalances, type Balances } from '@/lib/balances';

export default function BalanceCard({
  publicKey,
  refreshKey,
  embedded = false,
}: {
  publicKey: string;
  refreshKey: number;
  embedded?: boolean;
}) {
  const [balances, setBalances] = useState<Balances | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchBalances(publicKey)
      .then((b) => active && setBalances(b))
      .catch(() => active && setBalances(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [publicKey, refreshKey]);

  if (loading) {
    return (
      <div className={`grid grid-cols-2 gap-3 ${embedded ? '' : 'mt-4'}`}>
        <div className="skeleton h-20 rounded-lg" />
        <div className="skeleton h-20 rounded-lg" />
      </div>
    );
  }

  if (balances && !balances.funded) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <p className="font-medium">Account not funded</p>
        <p className="mt-1 text-amber-700">
          Use Friendbot below to receive testnet XLM before applying.
        </p>
      </div>
    );
  }

  if (!balances) {
    return <p className="text-sm text-red-600">Failed to load balances.</p>;
  }

  return (
    <div className={`grid grid-cols-2 gap-3 ${embedded ? '' : 'mt-4'}`}>
      <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
            X
          </span>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            XLM Balance
          </p>
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          {balances.xlm}
        </p>
      </div>
      <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
            $
          </span>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            USDC Balance
          </p>
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          {balances.usdc}
        </p>
      </div>
    </div>
  );
}
