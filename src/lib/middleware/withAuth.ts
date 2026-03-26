import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '../session/validateSession';
import { computeFingerprint } from '../fingerprint/computeFingerprint';

// Extended type for injecting verified data
export type AuthContext = { params: any; verifiedUid: string; verifiedRole: string; };

export function withAuth(handler: (req: NextRequest, ctx: AuthContext) => any) {
  return async (req: NextRequest, context: { params: any }) => {
    // Architecture specified client explicitly attaches both Session ID and UID representation headers
    const sessionId = req.headers.get('x-session-id');
    const uid = req.headers.get('x-user-id'); 
    
    if (!uid || !sessionId) {
      return NextResponse.json({ error: 'Missing authentication headers' }, { status: 401 });
    }

    const fingerprint = computeFingerprint(req);
    const result = await validateSession(uid, sessionId, fingerprint);
    
    if (!result.isValid) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const authCtx: AuthContext = {
      ...context,
      verifiedUid: result.uid!,
      verifiedRole: result.role!
    };

    return handler(req, authCtx);
  };
}
