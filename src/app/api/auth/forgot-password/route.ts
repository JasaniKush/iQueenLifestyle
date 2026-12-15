import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { findAdminByIdentifier } from '@/lib/admin-auth';
import { createBuyerResetToken } from '@/lib/buyer-auth';
import { buildBuyerPasswordResetEmail } from '@/lib/email/templates';
import { isEmailProviderConfigured, sendTransactionalEmail } from '@/lib/email/mailer';
import { rateLimit } from '@/lib/rate-limit';
import { safeError } from '@/lib/server-auth';

const GENERIC_SUCCESS_MESSAGE =
  'If a wholesale buyer account exists for that email address, a password recovery link has been sent.';

function resolveBaseUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  try {
    const reqUrl = new URL(request.url);
    return reqUrl.origin;
  } catch {
    return 'https://iqueenlifestyle.com';
  }
}

export async function POST(request: Request) {
  const limit = rateLimit(request, {
    key: 'buyer_forgot_password',
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Too many password recovery requests. Please wait 15 minutes and try again.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const emailRaw = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailRaw)) {
      return NextResponse.json(
        { error: 'Please enter a valid business email address.' },
        { status: 400 }
      );
    }

    // Never expose admin accounts or issue buyer recovery tokens for admins
    if (findAdminByIdentifier(emailRaw)) {
      return NextResponse.json({ success: true, message: GENERIC_SUCCESS_MESSAGE });
    }

    const profile = await dataStore.getProfileByEmail(emailRaw);
    if (!profile || profile.role !== 'buyer') {
      // Return identical generic response to avoid email enumeration
      return NextResponse.json({ success: true, message: GENERIC_SUCCESS_MESSAGE });
    }

    const rawToken = await createBuyerResetToken(profile.email);
    const baseUrl = resolveBaseUrl(request);
    const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    if (isEmailProviderConfigured()) {
      const rendered = buildBuyerPasswordResetEmail({
        fullName: profile.full_name,
        resetUrl,
        expiresMinutes: 30,
      });

      const sendRes = await sendTransactionalEmail({
        to: profile.email,
        email: rendered,
        idempotencyKey: `buyer-reset-${Date.now()}-${profile.id}`,
      });

      if (!sendRes.ok) {
        console.warn('[BuyerForgotPassword] Email delivery failed:', sendRes.error);
      }
    } else {
      console.warn('[BuyerForgotPassword] RESEND_API_KEY not configured; recovery email not dispatched.');
    }

    return NextResponse.json({
      success: true,
      message: GENERIC_SUCCESS_MESSAGE,
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
