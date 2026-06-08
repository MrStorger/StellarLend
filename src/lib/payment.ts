import {
  TransactionBuilder,
  Operation,
  Asset,
  BASE_FEE,
  Memo,
  StrKey,
} from '@stellar/stellar-sdk';
import { horizon, NETWORK_PASSPHRASE, USDC_ISSUER } from './stellar';

export type AssetCode = 'XLM' | 'USDC';

/** Minimum XLM sent to self to anchor a loan application on-chain (not the loan principal). */
export const LOAN_APPLICATION_ANCHOR_AMOUNT = '0.0000001';

export function isValidStellarAddress(address: string): boolean {
  return StrKey.isValidEd25519PublicKey(address.trim());
}

/** Compact memo for a loan request (Stellar text memos are max 28 bytes). */
export function buildLoanApplicationMemo(
  amount: string,
  duration: string,
  purpose: string,
): string {
  const compact = `LN:${amount}XLM/${duration}`.replace(/\s+/g, '');
  if (compact.length <= 28) return compact;
  const fallback = `LN:${amount}XLM`;
  if (fallback.length <= 28) return fallback;
  return purpose.slice(0, 28) || 'Loan request';
}

/**
 * Record a loan application on-chain via a minimal self-payment + memo.
 * The borrower does NOT send the loan principal — only a tiny anchor amount.
 */
export async function buildLoanApplicationXDR(
  borrower: string,
  amount: string,
  duration: string,
  purpose: string,
): Promise<string> {
  return buildPaymentXDR(
    borrower,
    borrower,
    LOAN_APPLICATION_ANCHOR_AMOUNT,
    'XLM',
    buildLoanApplicationMemo(amount, duration, purpose),
  );
}

function formatHorizonSubmitError(e: unknown): Error {
  const err = e as {
    response?: { data?: { extras?: { result_codes?: unknown }; detail?: string } };
    message?: string;
  };
  const detail = err.response?.data?.detail;
  const codes = err.response?.data?.extras?.result_codes;
  if (detail) return new Error(detail);
  if (codes) return new Error(`Transaction failed: ${JSON.stringify(codes)}`);
  if (e instanceof Error) return e;
  return new Error('Transaction submission failed');
}

/** Build an unsigned classic payment transaction and return its XDR. */
export async function buildPaymentXDR(
  sender: string,
  destination: string,
  amount: string,
  assetCode: AssetCode,
  memo?: string,
): Promise<string> {
  if (assetCode === 'USDC' && !USDC_ISSUER) {
    throw new Error('USDC issuer is not configured (set NEXT_PUBLIC_USDC_ISSUER in .env.local)');
  }

  const asset =
    assetCode === 'XLM' ? Asset.native() : new Asset('USDC', USDC_ISSUER);

  // Load via Horizon so the sequence number matches the classic ledger.
  const account = await horizon.loadAccount(sender);

  const builder = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(Operation.payment({ destination, asset, amount }))
    .setTimeout(60);

  if (memo?.trim()) {
    builder.addMemo(Memo.text(memo.trim().slice(0, 28)));
  }

  return builder.build().toXDR();
}

/** Submit a Freighter-signed XDR via Horizon testnet. Returns the transaction hash. */
export async function submitSignedXDR(signedXdr: string): Promise<string> {
  const tx = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);
  try {
    const res = await horizon.submitTransaction(tx);
    return res.hash;
  } catch (e: unknown) {
    throw formatHorizonSubmitError(e);
  }
}

/**
 * Horizon `submitTransaction` is synchronous — the tx is final when submit returns.
 * Kept for callers that already poll; no-op after a successful Horizon submit.
 */
export async function pollTransaction(_hash: string): Promise<void> {
  return;
}
