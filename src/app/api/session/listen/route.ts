import { NextRequest, NextResponse } from 'next/server';
import { collections } from '../../../../lib/firebase/firestoreClient';

export async function GET(req: NextRequest) {
  const uid = req.nextUrl.searchParams.get('uid');
  if (!uid) {
    return new NextResponse('Missing UID query bindings', { status: 400 });
  }

  // Uses Server-Side Events via a ReadableStream interface, which handles disconnects automatically relying on native EventSource reconnect loops internally by Vercel Function timeouts
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      
      controller.enqueue(encoder.encode(':connected\n\n'));

      const unsubscribe = collections.activatedSession.doc(uid).onSnapshot(
        (doc) => {
          if (!doc.exists) {
            // Unconditionally fires if deleted organically (logout, inactivity) or manually overridden (kick/relogin via 1 concurrency rule)
            controller.enqueue(encoder.encode('event: session_terminated\ndata: {}\n\n'));
            controller.close();
            unsubscribe();
            return;
          }

          const data = doc.data();
          if (data?.ping) {
            // Heartbeat check request populated by 4H ping CRON job
            controller.enqueue(encoder.encode('event: ping\ndata: {}\n\n'));
          }
        },
        (error) => {
          console.error('SSE Error:', error);
          controller.error(error);
        }
      );

      // Auto-teardown upon TCP breakdown
      req.signal.addEventListener('abort', () => {
        unsubscribe();
        controller.close();
      });
    }
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    },
  });
}
