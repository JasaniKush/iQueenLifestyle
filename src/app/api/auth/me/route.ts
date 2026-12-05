import { NextResponse } from 'next/server';
import { verifyRequest, safeError } from '@/lib/server-auth';

/**
 * GET /api/auth/me
 * Returns the currently authenticated user based on session cookie.
 * No longer accepts ?email= query param (was an unauthenticated enumeration vector).
 */
export async function GET(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.authenticated || !auth.user) {
      return NextResponse.json({ profile: null }, { status: 200 });
    }

    let company = null;
    if (auth.user.company_id) {
      const { dataStore } = await import('@/lib/data-store');
      company = await dataStore.getCompanyById(auth.user.company_id);
    }

    return NextResponse.json({
      profile: { ...auth.user, is_owner: auth.isOwner },
      company,
      isOwner: auth.isOwner,
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
