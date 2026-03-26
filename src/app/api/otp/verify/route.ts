import { NextRequest, NextResponse } from 'next/server';
import { resolveIdentifier } from '../../../../lib/identity/resolveIdentifier';
import { verifyOtp } from '../../../../lib/otp/verifyOtp';
import { kv } from '@vercel/kv';

async function handler(req: NextRequest) {
  try {
    const { identifier, otpCode } = await req.json();
    const uid = await resolveIdentifier(identifier);
    if (!uid) return NextResponse.json({ error: 'Identifier not found' }, { status: 404 });

    const isValid = await verifyOtp(uid, otpCode);
    if (!isValid) return NextResponse.json({ error: 'Invalid OTP' }, { status: 401 });

    // Since verifyOtp intrinsically destroys the KV OTP struct upon a successful scan, 
    // we allocate an interim `reset-token` that functions like activate and password/reset can consume later so that the client doesn't need to re-verify.
    const interimToken = `token_${uid}_${Date.now()}`;
    await kv.set(interimToken, 'verified', { px: 10 * 60 * 1000 }); // 10 minute token TTL

    return NextResponse.json({ success: true, interimToken });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export const POST = handler;
