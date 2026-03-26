import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthContext } from '../../../../lib/middleware/withAuth';
import { verifyOtp } from '../../../../lib/otp/verifyOtp';
import { authClient } from '../../../../lib/firebase/authClient';
import { deleteSession } from '../../../../lib/session/deleteSession';
import { kv } from '@vercel/kv';

async function handler(req: NextRequest, ctx: AuthContext) {
  try {
    const { otpCode, interimToken, newPassword } = await req.json();
    const uid = ctx.verifiedUid;

    if (interimToken) {
      const isTokenValid = await kv.get(interimToken);
      if (!isTokenValid) return NextResponse.json({ error: 'Invalid or expired interim token' }, { status: 401 });
      await kv.del(interimToken);
    } else {
      const otpValid = await verifyOtp(uid, otpCode);
      if (!otpValid) return NextResponse.json({ error: 'Invalid OTP' }, { status: 401 });
    }

    await authClient.updateUser(uid, { password: newPassword });

    // Enforce spec: Password change deletes the current session document, simultaneously voiding the identity across all interfaces.
    await deleteSession(uid);

    return NextResponse.json({ success: true, message: 'Password changed, session terminated.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export const POST = (req: NextRequest, context: any) => withAuth(handler)(req, context);
