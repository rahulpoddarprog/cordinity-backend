import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthContext } from '../../../../lib/middleware/withAuth';
import { collections, FieldValue } from '../../../../lib/firebase/firestoreClient';

async function handler(req: NextRequest, ctx: AuthContext) {
  // `withAuth` already updated `lastActivity`. We must clear the `ping` tracker to avert CRON suspension
  await collections.activatedSession.doc(ctx.verifiedUid).update({
    ping: FieldValue.delete()
  });

  return NextResponse.json({ success: true, message: 'Ping cleared natively.' });
}

export const POST = (req: NextRequest, context: any) => withAuth(handler)(req, context);
