import { NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/admin-auth';
import { createSession, buildSessionCookie, buildAdminCookie, safeError, SESSION_TTL_MS } from '@/lib/server-auth';
import { rateLimit } from '@/lib/rate-limit';
import { dataStore } from '@/lib/data-store';
import { extractSafeIp, recordAdminAuditEvent, startAdminSession } from '@/lib/admin-monitoring';

export async function POST(request: Request) {
  // Rate limit: 5 admin login attempts per IP per 5 minutes to prevent brute-force attacks
  const limit = rateLimit(request, { key: 'admin-login', limit: 5, windowMs: 5 * 60 * 1000 });
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Too many administrative login attempts. Please wait 5 minutes before retrying.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const identifier = (body.mobile || body.phone || body.identifier || '').toString().trim();
    const password = (body.password || '').toString();

    if (!identifier || !password) {
      return NextResponse.json(
        { error: 'Registered mobile number and password are required.' },
        { status: 400 }
      );
    }

    const authResult = authenticateAdmin(identifier, password);
    if (!authResult.success || !authResult.admin || !authResult.profile) {
      await recordAdminAuditEvent({
        admin: {
          id: 'unknown-admin-attempt',
          email: identifier.slice(0, 64),
          full_name: 'Unauthenticated Attempt',
        },
        activityType: 'ADMIN_LOGIN_FAILED',
        description: `Failed administrator login attempt for identifier "${identifier.slice(0, 32)}".`,
        entityType: 'session',
        entityId: 'failed-login',
        status: 'failed',
        ipAddress: extractSafeIp(request),
        sendEmail: false,
      });

      return NextResponse.json(
        { error: authResult.error || 'Invalid administrator credentials or unauthorized mobile number.' },
        { status: 401 }
      );
    }

    // Ensure the profile exists in dataStore so session lookups succeed
    const existingProfile = await dataStore.getProfileByEmail(authResult.profile.email);
    if (!existingProfile) {
      // In-memory or fallback sync
      (dataStore as any).profiles = (dataStore as any).profiles || [];
      const foundIdx = (dataStore as any).profiles.findIndex(
        (p: any) => p.email.toLowerCase() === authResult.profile!.email.toLowerCase()
      );
      if (foundIdx >= 0) {
        (dataStore as any).profiles[foundIdx] = authResult.profile;
      } else {
        (dataStore as any).profiles.push(authResult.profile);
      }
    }

    // Create httpOnly signed server-side session token with administrator role
    const token = createSession(authResult.profile.email, 'admin');
    const adminSession = await startAdminSession({
      admin: authResult.profile,
      token,
      ttlMs: SESSION_TTL_MS,
      request,
    });

    const response = NextResponse.json({
      success: true,
      profile: authResult.profile,
      admin: {
        id: authResult.admin.id,
        name: authResult.admin.name,
        phone: authResult.admin.phone,
        email: authResult.admin.email,
        role: authResult.admin.role,
        isOwner: Boolean(authResult.profile.is_owner),
      },
      sessionId: adminSession.id,
      message: `Welcome back, ${authResult.admin.name}. Administrator access granted.`,
    });

    response.headers.append('Set-Cookie', buildSessionCookie(token));
    response.headers.append('Set-Cookie', buildAdminCookie(token));
    return response;
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
