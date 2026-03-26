import { collections } from '../firebase/firestoreClient';

/**
 * Assets whether an account is fully activated.
 */
export async function checkActivation(uid: string): Promise<boolean> {
  if (!uid) return false;
  
  const docRef = collections.activatedAccount.doc(uid);
  const docSnap = await docRef.get();
  
  return docSnap.exists;
}
