export type LoanStatus = 'pending' | 'approved' | 'rejected';

export interface Loan {
  id: string;
  borrowerAddress: string;
  lenderAddress: string;
  amount: string;
  duration: string;
  purpose: string;
  status: LoanStatus;
  createdAt: string;
  txHash: string;
}

const STORAGE_KEY = 'stellarx-loans';

function readLoans(): Loan[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as Loan[];
  } catch {
    return [];
  }
}

function writeLoans(loans: Loan[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
}

export function getLoans(): Loan[] {
  return readLoans().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function addLoan(loan: Loan): void {
  const loans = readLoans();
  loans.unshift(loan);
  writeLoans(loans);
}

export function updateLoanStatus(id: string, status: LoanStatus): Loan | null {
  const loans = readLoans();
  const index = loans.findIndex((l) => l.id === id);
  if (index === -1) return null;
  loans[index] = { ...loans[index], status };
  writeLoans(loans);
  return loans[index];
}

export function stellarExpertTxUrl(txHash: string): string {
  return `https://stellar.expert/explorer/testnet/tx/${txHash}`;
}
