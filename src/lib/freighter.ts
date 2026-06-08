import { NETWORK_PASSPHRASE } from './stellar';

type FreighterApiError = { code?: number; message?: string; ext?: string[] };

/** Thrown when Freighter refuses or fails to sign. `userRejected` is true for a cancel/deny. */
export class FreighterSigningError extends Error {
  readonly userRejected: boolean;

  constructor(message: string, userRejected: boolean) {
    super(message);
    this.name = 'FreighterSigningError';
    this.userRejected = userRejected;
  }
}

function isUserRejection(message: string, ext?: string[]): boolean {
  const combined = [message, ...(ext ?? [])].join(' ');
  return /reject|declin|cancel|denied/i.test(combined);
}

export function parseFreighterError(error: unknown): FreighterSigningError {
  if (typeof error === 'string') {
    return new FreighterSigningError(error, isUserRejection(error));
  }
  if (error && typeof error === 'object') {
    const e = error as FreighterApiError;
    const msg =
      e.message?.trim() || `Freighter error (code ${e.code ?? 'unknown'})`;
    return new FreighterSigningError(msg, isUserRejection(msg, e.ext));
  }
  return new FreighterSigningError('Signing failed in Freighter', false);
}

/** Pre-flight checks: extension present, site allowed, testnet, active account matches. */
export async function assertFreighterReady(expectedAddress: string): Promise<void> {
  const freighter = await import('@stellar/freighter-api');

  const connected = await freighter.isConnected();
  if (connected.error) throw parseFreighterError(connected.error);
  if (!connected.isConnected) {
    throw new FreighterSigningError(
      'Freighter not detected. Install it from freighter.app and reload.',
      false,
    );
  }

  const allowed = await freighter.isAllowed();
  if (allowed.error) throw parseFreighterError(allowed.error);
  if (!allowed.isAllowed) {
    throw new FreighterSigningError(
      'This site is not allowed in Freighter. Open Freighter → Settings → Connected apps and allow localhost.',
      false,
    );
  }

  const network = await freighter.getNetwork();
  if (network.error) throw parseFreighterError(network.error);
  if (network.networkPassphrase !== NETWORK_PASSPHRASE) {
    throw new FreighterSigningError(
      `Freighter is not on Test Net (active network: "${network.network || 'unknown'}"). ` +
        'Open Freighter and switch to Test Net, then try again.',
      false,
    );
  }

  const address = await freighter.getAddress();
  if (address.error) throw parseFreighterError(address.error);
  if (address.address && address.address !== expectedAddress) {
    throw new FreighterSigningError(
      `Freighter's active account does not match the connected wallet. ` +
        `Switch to ${expectedAddress.slice(0, 8)}… in Freighter or reconnect.`,
      false,
    );
  }
}

/** Sign an unsigned XDR with Freighter; throws {@link FreighterSigningError} on failure. */
export async function signWithFreighter(
  xdr: string,
  address: string,
): Promise<string> {
  await assertFreighterReady(address);

  const freighter = await import('@stellar/freighter-api');
  const signed = await freighter.signTransaction(xdr, {
    networkPassphrase: NETWORK_PASSPHRASE,
    address,
  });

  if (signed.error) {
    throw parseFreighterError(signed.error);
  }
  if (!signed.signedTxXdr) {
    throw new FreighterSigningError(
      'Freighter returned an empty signed transaction.',
      false,
    );
  }

  return signed.signedTxXdr;
}
