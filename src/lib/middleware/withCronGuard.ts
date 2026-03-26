import { NextRequest, NextResponse } from 'next/server';

export function withCronGuard(handler: Function) {
  return async (req: NextRequest, ...args: any[]) => {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized CRON execution' }, { status: 401 });
    }
    return handler(req, ...args);
  };
}
