import { signWithFreighter } from './freighter';
import { submitSignedXDR, pollTransaction } from './payment';

/**
 * Sign an unsigned XDR with Freighter, submit it, and poll to finality.
 * Returns the transaction hash. Use for simple "one-shot" actions
 * (trustlines, contract calls) that don't need granular status UI.
 */
export async function signAndSubmit(xdr: string, address: string): Promise<string> {
  const signedXdr = await signWithFreighter(xdr, address);
  const hash = await submitSignedXDR(signedXdr);
  await pollTransaction(hash);
  return hash;
}
