'use client';
import { useState } from 'react';
import {
  buildLoanApplicationXDR,
  isValidStellarAddress,
  submitSignedXDR,
  pollTransaction,
} from '@/lib/payment';
import { FreighterSigningError, signWithFreighter } from '@/lib/freighter';
import { addLoan } from '@/lib/loans';
import StellarExpertLink from '@/components/ui/StellarExpertLink';

type Status =
  | 'idle'
  | 'building'
  | 'signing'
  | 'submitting'
  | 'polling'
  | 'success'
  | 'error';

const STATUS_LABEL: Record<Status, string> = {
  idle: 'Submit Loan Application',
  building: 'Building transaction…',
  signing: 'Approve in Freighter…',
  submitting: 'Submitting to testnet…',
  polling: 'Confirming on-chain…',
  success: 'Submit Loan Application',
  error: 'Submit Loan Application',
};

const STEPS: { key: Status; label: string }[] = [
  { key: 'building', label: 'Build' },
  { key: 'signing', label: 'Sign' },
  { key: 'submitting', label: 'Submit' },
  { key: 'polling', label: 'Confirm' },
];

function stepIndex(status: Status): number {
  const idx = STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? -1 : idx;
}

export default function RequestLoan({
  publicKey,
  onRequested,
}: {
  publicKey: string;
  onRequested: () => void;
}) {
  const [lenderAddress, setLenderAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [duration, setDuration] = useState('');
  const [purpose, setPurpose] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [txHash, setTxHash] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const busy = ['building', 'signing', 'submitting', 'polling'].includes(status);
  const activeStep = stepIndex(status);

  const handleSubmit = async () => {
    setStatus('building');
    setErrorMsg('');
    setTxHash('');

    const trimmedLender = lenderAddress.trim();
    const trimmedDuration = duration.trim();
    const trimmedPurpose = purpose.trim();

    if (!isValidStellarAddress(trimmedLender)) {
      setErrorMsg('Enter a valid Stellar lender address (starts with G).');
      setStatus('error');
      return;
    }

    if (trimmedLender === publicKey) {
      setErrorMsg('Lender address must be different from your wallet address.');
      setStatus('error');
      return;
    }

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Enter a valid loan amount greater than 0.');
      setStatus('error');
      return;
    }

    try {
      const xdr = await buildLoanApplicationXDR(
        publicKey,
        amount,
        trimmedDuration,
        trimmedPurpose,
      );

      setStatus('signing');
      const signedXdr = await signWithFreighter(xdr, publicKey);

      setStatus('submitting');
      const hash = await submitSignedXDR(signedXdr);
      setTxHash(hash);

      setStatus('polling');
      await pollTransaction(hash);

      addLoan({
        id: crypto.randomUUID(),
        borrowerAddress: publicKey,
        lenderAddress: trimmedLender,
        amount,
        duration: trimmedDuration,
        purpose: trimmedPurpose,
        status: 'pending',
        createdAt: new Date().toISOString(),
        txHash: hash,
      });

      setStatus('success');
      onRequested();
    } catch (e: unknown) {
      if (e instanceof FreighterSigningError) {
        setErrorMsg(
          e.userRejected
            ? 'You cancelled the signing request in Freighter.'
            : e.message,
        );
      } else {
        setErrorMsg(e instanceof Error ? e.message : 'Loan request failed');
      }
      setStatus('error');
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-slate-100 px-6 py-5">
        <h2 className="text-lg font-bold text-slate-900">Loan Application</h2>
        <p className="mt-1 text-sm text-slate-500">
          Your request is anchored on Stellar testnet via a minimal self-payment
          (0.0000001 XLM) with a memo — you do not send the loan principal yet.
          Sign with Freighter to submit.
        </p>
      </div>

      <div className="p-6">
        {busy && (
          <div className="mb-6 rounded-lg border border-indigo-100 bg-indigo-50/60 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Transaction progress
            </p>
            <div className="flex items-center gap-2">
              {STEPS.map((step, i) => {
                const done = activeStep > i;
                const active = activeStep === i;
                return (
                  <div key={step.key} className="flex flex-1 items-center gap-2">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        done
                          ? 'bg-emerald-500 text-white'
                          : active
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {done ? '✓' : i + 1}
                    </div>
                    <span
                      className={`hidden text-xs font-medium sm:block ${
                        active ? 'text-indigo-700' : 'text-slate-500'
                      }`}
                    >
                      {step.label}
                    </span>
                    {i < STEPS.length - 1 && (
                      <div
                        className={`mx-1 hidden h-0.5 flex-1 sm:block ${
                          done ? 'bg-emerald-400' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            {status === 'signing' && (
              <p className="mt-3 text-sm font-medium text-indigo-700">
                Check your Freighter extension to approve the transaction.
              </p>
            )}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Lender Stellar address
            </label>
            <input
              type="text"
              placeholder="G… (funded testnet account)"
              value={lenderAddress}
              onChange={(e) => setLenderAddress(e.target.value)}
              className="input-field font-mono text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Loan amount
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                step="0.0000001"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="input-field pr-14"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                XLM
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Loan duration
            </label>
            <input
              type="text"
              placeholder="e.g. 30 days, 6 months"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Purpose of loan
            </label>
            <textarea
              rows={3}
              placeholder="Describe how you plan to use the funds…"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="input-field resize-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={
            busy || !lenderAddress || !amount || !duration.trim() || !purpose.trim()
          }
          className="btn-primary mt-6 w-full py-3.5 text-base shadow-lg shadow-indigo-500/20"
        >
          {busy && <Spinner />}
          {STATUS_LABEL[status]}
        </button>
      </div>

      {status === 'success' && (
        <div className="border-t border-emerald-100 bg-emerald-50 px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              ✓
            </div>
            <div>
              <p className="font-semibold text-emerald-800">
                Application submitted successfully
              </p>
              <p className="mt-1 text-sm text-emerald-700">
                Your loan is pending review. Track it under My Loans.
              </p>
              <StellarExpertLink
                txHash={txHash}
                className="mt-3 text-emerald-800 hover:text-emerald-950"
              />
            </div>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="border-t border-red-100 bg-red-50 px-6 py-4">
          <p className="text-sm font-medium text-red-700">{errorMsg}</p>
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}
