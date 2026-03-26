import { collections, Timestamp } from '../firebase/firestoreClient';
import { SESSION_EXPIRY_MS } from '../../constants/sessionConfig';

export type SessionValidationResult = {
  isValid: boolean;
  uid?: string;
  role?: string;
  error?: string;
};

/**
 * Resolves architectural session constraints.
 * Ensures the session token matches, the fingerprint matches,
 * and increments `lastActivity` strictly bounding 24 hr limits.
 */
export async function validateSession(uid: string, sessionId: string, incomingFingerprint: string): Promise<SessionValidationResult> {
  if (!uid || !sessionId || !incomingFingerprint) {
    return { isValid: false, error: 'Corrupt or missing session bindings.' };
  }

  const doc = await collections.activatedSession.doc(uid).get();
  if (!doc.exists) return { isValid: false, error: 'Session not found. Please log in again.' };

  const data = doc.data();
  if (data?.sessionId !== sessionId) return { isValid: false, error: 'Session invalidated by a concurrent login anywhere.' };
  
  if (data?.deviceFingerprint !== incomingFingerprint) return { isValid: false, error: 'Device mismatch or proxy context changed. Please log in again.' };

  const lastActivityMs = data?.lastActivity.toMillis();
  const nowMs = Timestamp.now().toMillis();

  if (nowMs - lastActivityMs > SESSION_EXPIRY_MS) {
    await collections.activatedSession.doc(uid).delete();
    return { isValid: false, error: 'Session expired naturally due to 24 hours of inactivity.' };
  }

  // Record successful assertion to continuously bump the expiry horizon.
  await collections.activatedSession.doc(uid).update({ lastActivity: Timestamp.now() });

  return { isValid: true, uid, role: data?.role };
}
