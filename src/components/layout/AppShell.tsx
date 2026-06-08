'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ConnectWallet from '@/components/ConnectWallet';
import type { WalletState } from '@/hooks/useWallet';

const LINKS = [
  { href: '/', label: 'Apply for Loan' },
  { href: '/loans', label: 'My Loans' },
];

export default function AppShell({
  wallet,
  children,
}: {
  wallet: WalletState;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="page-bg min-h-screen">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-500 shadow-sm">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M12 3L4 9v12h16V9L12 3z"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M9 21V12h6v9" stroke="white" strokeWidth="1.5" />
              </svg>
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-slate-900">
                StellarLend
              </p>
              <p className="hidden text-[11px] font-medium uppercase tracking-wider text-slate-400 sm:block">
                Powered by Stellar Testnet
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {LINKS.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <ConnectWallet {...wallet} />
        </div>

        <nav className="flex gap-1 border-t border-slate-100 px-4 py-2 md:hidden sm:px-6">
          {LINKS.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex-1 rounded-lg py-2 text-center text-sm font-medium ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <div className="text-center sm:text-left">
            <p className="text-sm font-semibold text-slate-800">StellarLend</p>
            <p className="mt-0.5 text-xs text-slate-500">
              Decentralized loan requests on the Stellar network
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://freighter.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <FreighterIcon />
              Freighter Wallet
            </a>
            <a
              href="https://stellar.expert/explorer/testnet"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
            >
              <ExplorerIcon />
              Stellar Expert
            </a>
          </div>
        </div>
        <div className="border-t border-slate-100 py-3 text-center text-[11px] text-slate-400">
          Testnet only · Not real money ·{' '}
          <a
            href="https://github.com/MrStorger/StellarLend"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-indigo-600 hover:underline"
          >
            StellarLend
          </a>
        </div>
      </footer>
    </div>
  );
}

function FreighterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="15" r="1.5" fill="currentColor" />
    </svg>
  );
}

function ExplorerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
