import crypto from 'crypto';
import { NextRequest } from 'next/server';

/**
 * Computes a SHA-256 fingerprint from the request context.
 * Securely uses standard Vercel edge headers.
 */
export function computeFingerprint(req: NextRequest): string {
  const userAgent = req.headers.get('user-agent') || 'unknown';
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
  const secChUa = req.headers.get('sec-ch-ua') || 'unknown';

  const rawString = `${userAgent}|${ip}|${secChUa}`;
  
  return crypto.createHash('sha256').update(rawString).digest('hex');
}
