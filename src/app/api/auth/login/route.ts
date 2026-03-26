import { NextRequest, NextResponse } from 'next/server';
import { resolveIdentifier } from '../../../../lib/identity/resolveIdentifier';
import { checkActivation } from '../../../../lib/identity/checkActivation';
import { resolveRole } from '../../../../lib/identity/resolveRole';
import { createSession } from '../../../../lib/session/createSession';
import { computeFingerprint } from '../../../../lib/fingerprint/computeFingerprint';
import { authClient } from '../../../../lib/firebase/authClient';
import { withRateLimit } from '../../../../lib/middleware/withRateLimit';
import { PORTAL_ACCESS } from '../../../../constants/roles';

async function handler(req: NextRequest) {
  try {
    const { identifier, password, portalType } = await req.json();
    
    // 1. Resolve UID
    const uid = await resolveIdentifier(identifier);
    if (!uid) return NextResponse.json({ error: 'Access Denied: Identifier not found' }, { status: 403 });

    // 2. Check Activation
    const isActivated = await checkActivation(uid);
    if (!isActivated) return NextResponse.json({ error: 'Access Denied: Account not activated' }, { status: 403 });

    // 3. Authenticate via Firebase REST Toolkit 
    // We fetch the email via Admin API in order to authenticate the user dynamically regardless of which login identifier was used.
    const userRecord = await authClient.getUser(uid);
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY; 
    const verifyRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
      method: 'POST',
      body: JSON.stringify({ email: userRecord.email, password, returnSecureToken: true }),
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (!verifyRes.ok) {
        return NextResponse.json({ error: 'Access Denied: Invalid credentials' }, { status: 403 });
    }

    // 4. Resolve Role and assert portal access checks
    const role = await resolveRole(uid);
    if (!role) return NextResponse.json({ error: 'Access Denied: Role unassigned' }, { status: 403 });

    const allowedRoles = PORTAL_ACCESS[portalType as keyof typeof PORTAL_ACCESS] || [];
    if (!(allowedRoles as readonly string[]).includes(role)) {
      return NextResponse.json({ error: 'Access Denied: Role mismatch for this dashboard' }, { status: 403 });
    }

    // 5. Compute contextual Fingerprint and establish the single concurrency Session
    const fingerprint = computeFingerprint(req);
    const sessionId = await createSession(uid, role, fingerprint);

    return NextResponse.json({ success: true, sessionId });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export const POST = (req: NextRequest) => withRateLimit(handler, 10, 60)(req);
