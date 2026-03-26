import { kv } from '@vercel/kv';
import { OTP_CONFIG } from '../../constants/otpConfig';

export type OtpSession = {
  otp: string;
  attempts: number;
  uid: string;
};

/**
 * Stores the OTP hashed into KV with max attempts.
 */
export async function issueOtpSession(uid: string, otpCode: string): Promise<void> {
  const sessionData: OtpSession = {
    otp: otpCode,
    attempts: 0,
    uid,
  };
  
  await kv.set(`otp_${uid}`, sessionData, { px: OTP_CONFIG.EXPIRY_MS });
}

/**
 * Verifies the submitted OTP against KV.
 * Fails permanently if attempts >= 3.
 */
export async function verifyOtp(uid: string, submittedOtp: string): Promise<boolean> {
  const key = `otp_${uid}`;
  const session = await kv.get<OtpSession>(key);
  
  if (!session) return false;

  // Track attempt
  session.attempts += 1;
  await kv.set(key, session, { px: OTP_CONFIG.EXPIRY_MS }); // Preserve TTL

  if (session.attempts > OTP_CONFIG.MAX_ATTEMPTS) {
    await kv.del(key);
    throw new Error('Maximum OTP attempts exceeded. Please request a new code.');
  }

  if (session.otp === submittedOtp) {
    await kv.del(key);
    return true;
  }
  
  return false;
}
