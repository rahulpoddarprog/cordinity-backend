/**
 * Wrapper for delivering the OTP message.
 * Simulates external SMS/SMTP logic relying on Firebase Auth providers.
 */
export async function sendOtp(channel: string, targetValue: string, otpCode: string): Promise<void> {
  // Normally integrated with Twilio / SendGrid / Amazon SES
  console.log(`[STUB] Sending OTP [${otpCode}] to channel [${channel}] at [${targetValue}]`);
}
