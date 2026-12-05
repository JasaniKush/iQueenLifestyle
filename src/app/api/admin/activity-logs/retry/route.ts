import { NextResponse } from 'next/server';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { retryAuditNotification } from '@/lib/admin-monitoring';

/**
 * POST /api/admin/activity-logs/retry — OWNER-LEVEL ADMINISTRATOR ONLY.
 * Safely retries ONLY the failed notification email for a recorded audit event
 * without repeating the original administrative operation.
 */
export async function POST(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.authenticated || !auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator authentication required.' }, { status: 401 });
    }
    if (!auth.isOwner) {
      return NextResponse.json(
        { error: 'Forbidden. Owner-level administrator access required.' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    const logId = typeof body?.logId === 'string' ? body.logId.trim() : '';
    if (!logId) {
      return NextResponse.json({ error: 'logId is required.' }, { status: 400 });
    }

    const updated = await retryAuditNotification(logId);
    if (!updated) {
      return NextResponse.json({ error: 'Audit log record not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: updated.notification_status === 'sent',
      log: updated,
      error: updated.notification_error,
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
