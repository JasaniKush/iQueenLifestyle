import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { rateLimit } from '@/lib/rate-limit';
import { safeError } from '@/lib/server-auth';

function sanitize(input: unknown, maxLen = 300): string {
  if (typeof input !== 'string') return '';
  return input.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

export async function POST(request: Request) {
  // Rate limit: 10 registrations per IP per 15 minutes
  const limit = rateLimit(request, { key: 'register', limit: 10, windowMs: 15 * 60 * 1000 });
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Too many registration requests. Please try again later.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const {
      fullName,
      email,
      phone,
      companyName,
      businessType,
      country,
      website,
      yearsInBusiness,
      expectedOrderVolume,
    } = body;

    // Strict validation
    if (!fullName || !email || !phone || !companyName || !businessType || !country) {
      return NextResponse.json(
        { error: 'Please fill in all required company and buyer profile fields.' },
        { status: 400 }
      );
    }

    const cleanEmail = sanitize(email, 120).toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 });
    }

    // Check if email already registered
    const existing = await dataStore.getProfileByEmail(cleanEmail);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email address is already registered.' },
        { status: 409 }
      );
    }

    // Always create as buyer with pending status (prevents privilege escalation attack)
    const result = await dataStore.createBuyerRegistration({
      fullName: sanitize(fullName, 120),
      email: cleanEmail,
      phone: sanitize(phone, 40),
      companyName: sanitize(companyName, 150),
      businessType: sanitize(businessType, 80) as any,
      country: sanitize(country, 80),
      website: website ? sanitize(website, 200) : undefined,
      yearsInBusiness: yearsInBusiness ? Math.min(Math.max(1, parseInt(String(yearsInBusiness)) || 1), 100) : 1,
      expectedOrderVolume: expectedOrderVolume ? sanitize(expectedOrderVolume, 100) : undefined,
    });

    return NextResponse.json({
      success: true,
      profile: result.profile,
      company: result.company,
      message:
        'Your wholesale buyer application has been submitted successfully. Our export verification team will review your business credentials and activate your catalogue access within 24 business hours.',
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
