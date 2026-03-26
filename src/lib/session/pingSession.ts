import { collections, Timestamp } from '../firebase/firestoreClient';
import { HEARTBEAT_PROBE_MS } from '../../constants/sessionConfig';

/**
 * Scans for idle sessions beyond 4 hours and artificially injects a `ping` timestamp.
 * Connected SSE clients respond to clear the ping if the browser is truly alive.
 */
export async function pingIdleSessions(): Promise<void> {
  const thresholdTime = Timestamp.fromMillis(Timestamp.now().toMillis() - HEARTBEAT_PROBE_MS);
  
  // Find sessions inactive for over heartbeat boundaries.
  const idleSessions = await collections.activatedSession
    .where('lastActivity', '<=', thresholdTime)
    .get();

  const batch = collections.activatedSession.firestore.batch();
  let count = 0;
  
  idleSessions.forEach(doc => {
    // Only dispatch a ping if we aren't already waiting on one.
    if (!doc.data().ping) {
      batch.update(doc.ref, { ping: Timestamp.now() });
      count++;
    }
  });

  if (count > 0) {
    await batch.commit();
  }
}
