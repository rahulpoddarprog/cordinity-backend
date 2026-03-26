import { NextRequest, NextResponse } from 'next/server';
import { withCronGuard } from '../../../../lib/middleware/withCronGuard';
import { collections, Timestamp } from '../../../../lib/firebase/firestoreClient';
import { SESSION_EXPIRY_MS } from '../../../../constants/sessionConfig';

async function handler(req: NextRequest) {
  try {
    const thresholdTime = Timestamp.fromMillis(Timestamp.now().toMillis() - SESSION_EXPIRY_MS);
    
    const expiredSessions = await collections.activatedSession
      .where('lastActivity', '<=', thresholdTime)
      .get();
      
    const batch = collections.activatedSession.firestore.batch();
    let count = 0;
    
    expiredSessions.forEach(doc => {
      // Direct array iteration pushing batch references 
      batch.delete(doc.ref);
      count++;
    });

    if (count > 0) {
      await batch.commit();
    }

    return NextResponse.json({ success: true, deletedCount: count });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export const GET = (req: NextRequest) => withCronGuard(handler)(req);
