export const OTP_CONFIG = {
  // 10 minutes from issuance
  EXPIRY_MS: 10 * 60 * 1000,
  
  // Max wrong attempts allowed before invalidation
  MAX_ATTEMPTS: 3,
  
  // 1 minute before another OTP can be requested
  RESEND_COOLDOWN_MS: 60 * 1000,
  
  // OTP Rate limits
  RATE_LIMIT: {
    MAX_REQUESTS: 5,
    WINDOW_MS: 60 * 60 * 1000, // 1 hour window for 5 requests
  }
} as const;
