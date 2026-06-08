'use client';
import { useState, useCallback } from 'react';
import { useWallet } from '@/hooks/useWallet';
import AppShell from '@/components/layout/AppShell';
import LoanHistory from '@/components/LoanHistory';

export default function LoansPage() {
  const wallet = useWallet();
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return (
    <AppShell wallet={wallet}>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          My Loans
        </h1>
        <p className="mt-2 text-slate-500">
          Track all loan applications, update status, and verify each
          transaction on Stellar Expert.
        </p>
      </div>

      <LoanHistory refreshKey={refreshKey} />

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={refresh}
          className="btn-secondary text-sm"
        >
          Refresh list
        </button>
      </div>
    </AppShell>
  );
}
