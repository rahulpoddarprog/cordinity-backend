import { kv } from '@vercel/kv';
import { OTP_CONFIG } from '../../constants/otpConfig';

/**
 * Central rate limiter enforcing architecture limits:
 * - 5 requests per hour globally per identifier/uid
 * - 60 seconds strict cooldown between requests
 */
export async function enforceOtpRateLimit(ip: string, uidOrIdentifier: string): Promise<boolean> {
  const ipKey = `rl_otp_ip_${ip}`;
  const targetKey = `rl_otp_target_${uidOrIdentifier}`;

  const pipeline = kv.pipeline();
  
  // Rate limits per hour
  pipeline.get<number>(ipKey);
  pipeline.get<number>(targetKey);

  // Cooldown check
  const cdKey = `cd_otp_${uidOrIdentifier}`;
  pipeline.get<string>(cdKey);

  const results = await pipeline.exec();
  const [ipCount, targetCount, cooldown] = results as [number | null, number | null, string | null];

  if (cooldown) {
    throw new Error('Please wait 60 seconds before requesting another OTP.');
  }

  if ((ipCount || 0) >= OTP_CONFIG.RATE_LIMIT.MAX_REQUESTS || 
      (targetCount || 0) >= OTP_CONFIG.RATE_LIMIT.MAX_REQUESTS) {
    throw new Error('Rate limit exceeded. Try again in an hour.');
  }

  return true;
}

export async function incrementOtpRateLimit(ip: string, uidOrIdentifier: string): Promise<void> {
  const ipKey = `rl_otp_ip_${ip}`;
  const targetKey = `rl_otp_target_${uidOrIdentifier}`;
  const cdKey = `cd_otp_${uidOrIdentifier}`;

  const pipeline = kv.pipeline();
  pipeline.incr(ipKey);
  pipeline.expire(ipKey, OTP_CONFIG.RATE_LIMIT.WINDOW_MS / 1000);
  
  pipeline.incr(targetKey);
  pipeline.expire(targetKey, OTP_CONFIG.RATE_LIMIT.WINDOW_MS / 1000);

  pipeline.set(cdKey, '1', { px: OTP_CONFIG.RESEND_COOLDOWN_MS });
  
  await pipeline.exec();
}
