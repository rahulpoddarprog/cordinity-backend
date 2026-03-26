import { NextRequest, NextResponse } from 'next/server';
import { kv } from '@vercel/kv';

export function withRateLimit(handler: Function, maxRequests = 100, windowSecs = 60) {
  return async (req: NextRequest, ...args: any[]) => {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const key = `ratelimit_global_${ip}`;
    
    const count = await kv.incr(key);
    if (count === 1) {
      await kv.expire(key, windowSecs);
    }
    
    if (count > maxRequests) {
      return NextResponse.json({ error: 'Rate limit exceeded for endpoint' }, { status: 429 });
    }
    
    return handler(req, ...args);
  };
}
