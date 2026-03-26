import { NextRequest, NextResponse } from 'next/server';
import { resolveIdentifier } from '../../../../lib/identity/resolveIdentifier';
import { verifyOtp } from '../../../../lib/otp/verifyOtp';
import { checkActivation } from '../../../../lib/identity/checkActivation';
import { authClient } from '../../../../lib/firebase/authClient';
import { kv } from '@vercel/kv';

async function handler(req: NextRequest) {
  try {
    // Allows either direct Raw OTP validation OR consuming the interimToken provisioned by /api/otp/verify
    const { identifier, otpCode, interimToken, newPassword } = await req.json();
    const uid = await resolveIdentifier(identifier);
    if (!uid) return NextResponse.json({ error: 'Identifier not found' }, { status: 404 });

    const isActivated = await checkActivation(uid);
    if (!isActivated) return NextResponse.json({ error: 'Account not activated context' }, { status: 400 });

    if (interimToken) {
      const isTokenValid = await kv.get(interimToken);
      if (!isTokenValid) return NextResponse.json({ error: 'Invalid or expired interim token' }, { status: 401 });
      await kv.del(interimToken);
    } else {
      const otpValid = await verifyOtp(uid, otpCode);
      if (!otpValid) return NextResponse.json({ error: 'Invalid OTP' }, { status: 401 });
    }

    await authClient.updateUser(uid, { password: newPassword });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export const POST = handler;
