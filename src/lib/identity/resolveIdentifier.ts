import { collections } from '../firebase/firestoreClient';

/**
 * Validates the login identifier and resolves it to a Firebase UID.
 * @param identifier Roll number or Email string
 * @returns uid string or null if not found
 */
export async function resolveIdentifier(identifier: string): Promise<string | null> {
  if (!identifier) return null;
  // Use lower case to prevent simple case-mismatch bypassing
  const docRef = collections.loginIdentifier.doc(identifier.toLowerCase());
  const docSnap = await docRef.get();
  
  if (!docSnap.exists) return null;
  
  const data = docSnap.data();
  return data?.uid || null;
}
