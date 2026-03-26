import { NextRequest, NextResponse } from 'next/server';
import { resolveIdentifier } from '../../../../lib/identity/resolveIdentifier';
import { generateOtp } from '../../../../lib/otp/generateOtp';
import { enforceOtpRateLimit, incrementOtpRateLimit } from '../../../../lib/otp/otpRateLimiter';
import { issueOtpSession } from '../../../../lib/otp/verifyOtp';
import { sendOtp } from '../../../../lib/otp/sendOtp';

async function handler(req: NextRequest) {
  try {
    const { identifier, channel } = await req.json();
    const uid = await resolveIdentifier(identifier);
    if (!uid) return NextResponse.json({ error: 'Identifier not found' }, { status: 404 });

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    
    // Check Rate limits globally via Vercel KV
    await enforceOtpRateLimit(ip, uid);

    const otpCode = generateOtp();
    await issueOtpSession(uid, otpCode);
    await sendOtp(channel, identifier, otpCode);
    
    // Tick increment
    await incrementOtpRateLimit(ip, uid);

    return NextResponse.json({ success: true, message: 'OTP dispatched' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export const POST = handler;
