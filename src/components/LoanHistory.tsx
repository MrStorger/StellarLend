'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  getLoans,
  updateLoanStatus,
  type Loan,
  type LoanStatus,
} from '@/lib/loans';
import StatusBadge from '@/components/ui/StatusBadge';
import StellarExpertLink from '@/components/ui/StellarExpertLink';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-6)}`;
}

function LoanStats({ loans }: { loans: Loan[] }) {
  const counts = useMemo(() => {
    return loans.reduce(
      (acc, l) => {
        acc[l.status] += 1;
        return acc;
      },
      { pending: 0, approved: 0, rejected: 0 } as Record<LoanStatus, number>,
    );
  }, [loans]);

  const items: { label: string; value: number; color: string }[] = [
    { label: 'Pending', value: counts.pending, color: 'text-amber-600' },
    { label: 'Approved', value: counts.approved, color: 'text-emerald-600' },
    { label: 'Rejected', value: counts.rejected, color: 'text-red-600' },
  ];

  return (
    <div className="mb-6 grid grid-cols-3 gap-3">
      {items.map(({ label, value, color }) => (
        <div key={label} className="card p-4 text-center">
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">{label}</p>
        </div>
      ))}
    </div>
  );
}

export default function LoanHistory({ refreshKey = 0 }: { refreshKey?: number }) {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [filter, setFilter] = useState<LoanStatus | 'all'>('all');

  const reload = useCallback(() => {
    setLoans(getLoans());
  }, []);

  useEffect(() => {
    reload();
  }, [reload, refreshKey]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'stellarx-loans') reload();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [reload]);

  const handleStatusChange = (id: string, status: LoanStatus) => {
    updateLoanStatus(id, status);
    reload();
  };

  const filtered =
    filter === 'all' ? loans : loans.filter((l) => l.status === filter);

  if (loans.length === 0) {
    return (
      <div className="card flex flex-col items-center px-6 py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <rect x="9" y="3" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-slate-900">No loans yet</h3>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          Submit your first loan application to see it here with on-chain
          verification via Stellar Expert.
        </p>
        <Link href="/" className="btn-primary mt-6 px-6">
          Apply for a loan
        </Link>
      </div>
    );
  }

  return (
    <div>
      <LoanStats loans={loans} />

      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
              filter === f
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {f === 'all' ? 'All loans' : f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-8 text-center text-sm text-slate-500">
          No {filter} loans found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((loan) => (
            <article key={loan.id} className="card overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-slate-900">
                      {loan.amount}
                    </span>
                    <span className="text-sm font-semibold text-slate-400">XLM</span>
                  </div>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {formatDate(loan.createdAt)}
                  </p>
                </div>
                <StatusBadge status={loan.status} />
              </div>

              <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
                <Field label="Duration" value={loan.duration} />
                <Field label="Purpose" value={loan.purpose} className="sm:col-span-1" />
                <Field
                  label="Borrower"
                  value={truncateAddress(loan.borrowerAddress)}
                  mono
                  title={loan.borrowerAddress}
                />
                <Field
                  label="Lender"
                  value={truncateAddress(loan.lenderAddress)}
                  mono
                  title={loan.lenderAddress}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
                <StellarExpertLink txHash={loan.txHash} />

                {loan.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(loan.id, 'approved')}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(loan.id, 'rejected')}
                      className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  mono,
  title,
  className = '',
}: {
  label: string;
  value: string;
  mono?: boolean;
  title?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </dt>
      <dd
        className={`mt-1 text-sm text-slate-800 ${mono ? 'font-mono' : ''}`}
        title={title}
      >
        {value}
      </dd>
    </div>
  );
}
