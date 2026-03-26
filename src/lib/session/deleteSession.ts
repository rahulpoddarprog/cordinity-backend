import { collections } from '../firebase/firestoreClient';

/**
 * Instantly voids the session identity.
 * Over HTTP, old clients will be dropped via the SSE listener tracking this doc's deletion.
 */
export async function deleteSession(uid: string): Promise<void> {
  await collections.activatedSession.doc(uid).delete();
}
