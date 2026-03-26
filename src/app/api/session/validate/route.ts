import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthContext } from '../../../../lib/middleware/withAuth';

async function handler(req: NextRequest, ctx: AuthContext) {
  // `withAuth` already linearly executes validateSession which increments `lastActivity` properly.
  // Success inherently guarantees the session was validated and active constraints bumped.
  return NextResponse.json({ success: true, verifiedRole: ctx.verifiedRole });
}

export const POST = (req: NextRequest, context: any) => withAuth(handler)(req, context);
