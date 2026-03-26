import { collections } from '../firebase/firestoreClient';
import { RoleType } from '../../constants/roles';

/**
 * Retrieves the canonical authorization role for a given Firebase UID.
 */
export async function resolveRole(uid: string): Promise<RoleType | null> {
  if (!uid) return null;
  
  const docRef = collections.orgRole.doc(uid);
  const docSnap = await docRef.get();
  
  if (!docSnap.exists) return null;
  
  const data = docSnap.data();
  return (data?.role as RoleType) || null;
}
