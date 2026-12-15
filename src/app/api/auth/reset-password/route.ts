import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import {
  consumeBuyerResetToken,
  hashBuyerPassword,
  setStoredBuyerPasswordHash,
  validateBuyerPasswordStrength,
  verifyBuyerResetToken,
} from '@/lib/buyer-auth';
import { rateLimit } from '@/lib/rate-limit';
import { safeError } from '@/lib/server-auth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token') || '';
    const check = await verifyBuyerResetToken(token);

    if (!check.valid) {
      return NextResponse.json(
        {
          valid: false,
          reason: check.reason || 'invalid',
          error:
            check.reason === 'expired'
              ? 'This password recovery link has expired. Please request a new one.'
              : check.reason === 'used'
              ? 'This password recovery link has already been used. Please request a new one.'
              : 'This password recovery link is invalid.',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ valid: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const limit = rateLimit(request, {
    key: 'buyer_reset_password',
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Too many password reset attempts. Please wait and try again.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const token = typeof body.token === 'string' ? body.token.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    if (!token) {
      return NextResponse.json({ error: 'Recovery token is missing.' }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }

    const strength = validateBuyerPasswordStrength(password);
    if (!strength.valid) {
      return NextResponse.json({ error: strength.error }, { status: 400 });
    }

    const consumed = await consumeBuyerResetToken(token);
    if (!consumed.ok || !consumed.email) {
      return NextResponse.json(
        {
          error:
            consumed.reason === 'expired'
              ? 'This password recovery link has expired. Please request a new one.'
              : consumed.reason === 'used'
              ? 'This password recovery link has already been used.'
              : 'This password recovery link is invalid.',
        },
        { status: 400 }
      );
    }

    const profile = await dataStore.getProfileByEmail(consumed.email);
    if (!profile || profile.role !== 'buyer') {
      return NextResponse.json({ error: 'Unable to update account password.' }, { status: 400 });
    }

    const newHash = hashBuyerPassword(password);
    await setStoredBuyerPasswordHash(profile.email, newHash);

    return NextResponse.json({
      success: true,
      message: 'Your password has been updated successfully. You can now sign in with your new password.',
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
