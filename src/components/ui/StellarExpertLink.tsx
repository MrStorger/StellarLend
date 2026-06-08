import { stellarExpertTxUrl } from '@/lib/loans';

export default function StellarExpertLink({
  txHash,
  className = '',
  label = 'View on Stellar Expert',
}: {
  txHash: string;
  className?: string;
  label?: string;
}) {
  return (
    <a
      href={stellarExpertTxUrl(txHash)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 transition-colors hover:text-sky-900 ${className}`}
    >
      <StellarExpertIcon />
      {label}
      <ExternalIcon />
    </a>
  );
}

function StellarExpertIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 12h8M12 8v8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 17L17 7M17 7H9M17 7V15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
