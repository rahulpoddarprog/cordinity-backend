import { NextRequest, NextResponse } from 'next/server';
import { withCronGuard } from '../../../../lib/middleware/withCronGuard';
import { pingIdleSessions } from '../../../../lib/session/pingSession';

async function handler(req: NextRequest) {
  try {
    // Queries firestore scaling batched ops
    await pingIdleSessions();
    return NextResponse.json({ success: true, message: 'Heartbeat probes cleanly distributed.' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export const GET = (req: NextRequest) => withCronGuard(handler)(req);
