import crypto from 'crypto';

/**
 * Generates a cryptographically strong 6-digit numeric OTP.
 */
export function generateOtp(): string {
  const min = 100000;
  const max = 999999;
  return crypto.randomInt(min, max + 1).toString();
}
