import { NextResponse } from 'next/server';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { rateLimit } from '@/lib/rate-limit';
import { findAdminByIdentifier, changeAdminPassword } from '@/lib/admin-auth';

export async function POST(request: Request) {
  // Verify that the request comes from an authenticated administrator session
  const auth = await verifyRequest(request);
  if (!auth.authenticated || !auth.isAdmin || !auth.user) {
    return NextResponse.json(
      { error: 'Unauthorized. You must be an authenticated administrator to perform this operation.' },
      { status: 401 }
    );
  }

  // Rate limit password change attempts: 5 per IP per 10 minutes
  const limit = rateLimit(request, { key: 'admin-password-change', limit: 5, windowMs: 10 * 60 * 1000 });
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Too many password change attempts. Please wait 10 minutes before retrying.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const { currentPassword, newPassword } = body;
    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: 'Both current password and new password are required.' },
        { status: 400 }
      );
    }

    // Match the authenticated admin
    const admin = findAdminByIdentifier(auth.user.email) || findAdminByIdentifier(auth.user.phone || '');
    if (!admin) {
      return NextResponse.json(
        { error: 'Administrator profile could not be resolved.' },
        { status: 403 }
      );
    }

    const result = changeAdminPassword(admin.id, currentPassword, newPassword);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to update administrator password.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Administrator password updated successfully.',
      adminId: admin.id,
      name: admin.name,
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}

