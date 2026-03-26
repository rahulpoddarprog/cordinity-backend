import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthContext } from '../../../../lib/middleware/withAuth';

async function handler(req: NextRequest, ctx: AuthContext) {
  return NextResponse.json({ success: true, role: ctx.verifiedRole });
}

export const GET = (req: NextRequest, context: any) => withAuth(handler)(req, context);
