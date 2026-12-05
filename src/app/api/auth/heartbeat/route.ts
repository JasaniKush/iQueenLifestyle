import { NextResponse } from 'next/server';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { touchAdminSession, sweepExpiredAdminSessions } from '@/lib/admin-monitoring';

/**
 * POST /api/auth/heartbeat
 * Updates last_activity_at for active admin sessions (so unexpected browser closure
 * can later be distinguished from explicit logout) and sweeps expired sessions.
 */
export async function POST(request: Request) {
  try {
    await sweepExpiredAdminSessions();
    const auth = await verifyRequest(request);
    if (!auth.authenticated || !auth.isAdmin || !auth.token) {
      return NextResponse.json({ ok: false, expired: true }, { status: 401 });
    }

    const session = await touchAdminSession(auth.token, true);
    if (!session || session.session_status !== 'active') {
      return NextResponse.json({ ok: false, expired: true }, { status: 401 });
    }

    return NextResponse.json({
      ok: true,
      sessionId: session.id,
      lastActivityAt: session.last_activity_at,
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
