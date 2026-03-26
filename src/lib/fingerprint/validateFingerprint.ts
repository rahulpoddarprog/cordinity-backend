import { NextRequest } from 'next/server';
import { computeFingerprint } from './computeFingerprint';

/**
 * Recomputes the request fingerprint and compares it to the stored session's fingerprint.
 */
export function validateFingerprint(req: NextRequest, storedFingerprint: string): boolean {
  const currentFingerprint = computeFingerprint(req);
  return currentFingerprint === storedFingerprint;
}
