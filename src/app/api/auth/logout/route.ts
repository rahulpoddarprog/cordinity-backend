import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthContext } from '../../../../lib/middleware/withAuth';
import { deleteSession } from '../../../../lib/session/deleteSession';

async function handler(req: NextRequest, ctx: AuthContext) {
  await deleteSession(ctx.verifiedUid);
  return NextResponse.json({ success: true });
}

export const POST = (req: NextRequest, context: any) => withAuth(handler)(req, context);
