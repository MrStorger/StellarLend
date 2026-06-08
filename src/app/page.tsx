'use client';
import { useState, useCallback } from 'react';
import { useWallet } from '@/hooks/useWallet';
import AppShell from '@/components/layout/AppShell';
import HeroSection from '@/components/HeroSection';
import WalletPanel from '@/components/WalletPanel';
import RequestLoan from '@/components/RequestLoan';

export default function Home() {
  const wallet = useWallet();
  const { publicKey } = wallet;
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return (
    <AppShell wallet={wallet}>
      <HeroSection wallet={wallet} />

      {publicKey ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <WalletPanel
              publicKey={publicKey}
              refreshKey={refreshKey}
              onRefresh={refresh}
            />

            <div className="card mt-4 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                How it works
              </p>
              <ul className="mt-3 space-y-3 text-sm text-slate-600">
                <li className="flex gap-2">
                  <span className="font-bold text-indigo-500">1.</span>
                  Fill in loan details and your lender&apos;s address
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-indigo-500">2.</span>
                  Sign the anchor transaction in Freighter (not the loan principal)
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-indigo-500">3.</span>
                  Verify the on-chain record on Stellar Expert
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-3">
            <RequestLoan publicKey={publicKey} onRequested={refresh} />
          </div>
        </div>
      ) : (
        <div className="card p-8 text-center">
          <p className="text-slate-600">
            Connect Freighter to view your wallet and submit a loan application.
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Don&apos;t have Freighter?{' '}
            <a
              href="https://freighter.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-indigo-600 hover:underline"
            >
              Install it here
            </a>{' '}
            and switch to Test Net.
          </p>
        </div>
      )}
    </AppShell>
  );
}
