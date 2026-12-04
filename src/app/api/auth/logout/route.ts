import { NextResponse } from 'next/server';
import { buildClearSessionCookie, buildClearAdminCookie, destroySession, verifyRequest, safeError } from '@/lib/server-auth';

/**
 * POST /api/auth/logout
 * Destroys the server-side session and clears all session and admin cookies.
 */
export async function POST(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (auth.token) {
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
