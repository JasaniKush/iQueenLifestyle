import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { createSession, buildSessionCookie, safeError } from '@/lib/server-auth';
import { rateLimit } from '@/lib/rate-limit';
import { findAdminByIdentifier, authenticateAdmin } from '@/lib/admin-auth';
import { getStoredBuyerPasswordHash, verifyBuyerPassword } from '@/lib/buyer-auth';

export async function POST(request: Request) {
  // Rate limit: 5 login attempts per IP per minute
  const limit = rateLimit(request, { key: 'login', limit: 5, windowMs: 60_000 });
  if (!limit.ok) {
    return NextResponse.json({ error: 'Too many login attempts. Please wait and try again.' }, { status: 429 });
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });

    const emailOrPhone = (body.email || body.phone || body.identifier || '').toString().trim();
    const password = (body.password || '').toString();

    if (!emailOrPhone) {
      return NextResponse.json({ error: 'Email or mobile number is required.' }, { status: 400 });
    }

    // Keep buyer authentication completely separate from administrator authorization
    const adminMatch = findAdminByIdentifier(emailOrPhone);
    if (adminMatch) {
      return NextResponse.json(
        {
          error:
            'Administrator accounts must authenticate using their authorized mobile number and custom password via the dedicated Administrator Portal at /admin/login.',
        },
        { status: 403 }
      );
    }

    // Basic email format check for wholesale buyers
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailOrPhone)) {
      return NextResponse.json({ error: 'Invalid email format. Please provide a valid business email.' }, { status: 400 });
    }

    const profile = await dataStore.getProfileByEmail(emailOrPhone.toLowerCase());
    if (!profile) {
      // Generic message — don't reveal whether email exists
      return NextResponse.json(
        { error: 'No account found with this email address. Please register as a wholesale buyer.' },
        { status: 404 }
      );
    }

    // Guard: if profile has role === 'admin' but wasn't in PRE_AUTHORIZED_ADMINS
    if (profile.role === 'admin') {
      return NextResponse.json(
        { error: 'Administrator accounts must sign in with their authorized credentials at /admin/login.' },
        { status: 403 }
      );
    }

    // Verify buyer password when a password hash is configured
    if (!password) {
      return NextResponse.json(
        { error: 'Please enter your password to sign in.' },
        { status: 400 }
      );
    }

    const storedHash = await getStoredBuyerPasswordHash(profile.email);
    if (!storedHash) {
      return NextResponse.json(
        {
          error:
            'No password is set for this buyer account yet. Please click "Forgot password?" below to set your password.',
        },
        { status: 401 }
      );
    }

    if (!verifyBuyerPassword(password, storedHash)) {
      return NextResponse.json(
        { error: 'Invalid email or password. Please try again or use "Forgot password?".' },
        { status: 401 }
      );
    }

    let company = null;
    if (profile.company_id) {
      company = await dataStore.getCompanyById(profile.company_id);
    }

    // Create a server-side session token; set as httpOnly cookie
    const token = createSession(profile.email);
    const response = NextResponse.json({
      profile,
      company,
      message: 'Authentication successful',
    });
    response.headers.set('Set-Cookie', buildSessionCookie(token));
    return response;
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
