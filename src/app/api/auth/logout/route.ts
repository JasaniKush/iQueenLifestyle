import { NextResponse } from 'next/server';
import { buildClearSessionCookie, buildClearAdminCookie, destroySession, verifyRequest, safeError } from '@/lib/server-auth';
import { endAdminSession } from '@/lib/admin-monitoring';

/**
 * POST /api/auth/logout
 * Records explicit admin logout, closes the persistent session, destroys tokens, and clears cookies.
 */
export async function POST(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (auth.token) {
      if (auth.isAdmin) {
        await endAdminSession({ token: auth.token, logoutType: 'explicit_logout' });
      }
      destroySession(auth.token);
    }
    const response = NextResponse.json({ success: true });
    response.headers.append('Set-Cookie', buildClearSessionCookie());
    response.headers.append('Set-Cookie', buildClearAdminCookie());
    return response;
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
