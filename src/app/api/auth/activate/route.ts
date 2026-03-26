import { NextRequest, NextResponse } from 'next/server';
import { collections, Timestamp } from '../../../../lib/firebase/firestoreClient';
import { resolveIdentifier } from '../../../../lib/identity/resolveIdentifier';
import { checkActivation } from '../../../../lib/identity/checkActivation';
import { verifyOtp } from '../../../../lib/otp/verifyOtp';
import { authClient } from '../../../../lib/firebase/authClient';
import { computeFingerprint } from '../../../../lib/fingerprint/computeFingerprint';
import { withRateLimit } from '../../../../lib/middleware/withRateLimit';

async function handler(req: NextRequest) {
  try {
    const { identifier, otpCode, newPassword } = await req.json();

    // Vercel strict location gating
    const lat = req.headers.get('x-vercel-ip-latitude');
    const lon = req.headers.get('x-vercel-ip-longitude');
    if (!lat || !lon) {
      return NextResponse.json({ error: 'Activation blocked: Location permissions denied implicitly by client connection.' }, { status: 403 });
    }

    const uid = await resolveIdentifier(identifier);
    if (!uid) return NextResponse.json({ error: 'Identifier not found' }, { status: 404 });

    const isActivated = await checkActivation(uid);
    if (isActivated) return NextResponse.json({ error: 'Account already activated' }, { status: 400 });

    const otpValid = await verifyOtp(uid, otpCode);
    if (!otpValid) return NextResponse.json({ error: 'Invalid OTP' }, { status: 401 });

    // Update Firebase Auth layer blindly since OTP is valid
    await authClient.updateUser(uid, { password: newPassword });

    // Finalize Activation record preserving system metrics
    await collections.activatedAccount.doc(uid).set({
      activatedAt: Timestamp.now(),
      ipAddress: req.headers.get('x-forwarded-for') || 'unknown',
      deviceFingerprint: computeFingerprint(req),
      geoLocation: { lat, lon },
      deviceMeta: req.headers.get('user-agent') || 'unknown',
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export const POST = (req: NextRequest) => withRateLimit(handler, 5, 60)(req);
