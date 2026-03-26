import { collections, Timestamp } from '../firebase/firestoreClient';
import { RoleType } from '../../constants/roles';
import { randomUUID } from 'crypto';

/**
 * Voids existing session (enforcing 1 session concurrency limit)
 * and generates a cryptographically secure session document.
 */
export async function createSession(uid: string, role: RoleType, deviceFingerprint: string): Promise<string> {
  const sessionId = randomUUID();
  
  // A set unconditionally overwrites the document and deletes old arbitrary fields
  await collections.activatedSession.doc(uid).set({
    sessionId,
    lastActivity: Timestamp.now(),
    role,
    deviceFingerprint,
  });

  return sessionId;
}
