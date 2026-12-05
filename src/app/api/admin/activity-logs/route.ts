import { NextResponse } from 'next/server';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { PRE_AUTHORIZED_ADMINS } from '@/lib/admin-auth';
import {
  extractSafeIp,
  getNotificationSettings,
  listAdminSessions,
  listAuditLogs,
  recordAdminAuditEvent,
  updateNotificationSettings,
} from '@/lib/admin-monitoring';
import { isEmailProviderConfigured } from '@/lib/email/mailer';

/**
 * GET /api/admin/activity-logs — OWNER-LEVEL ADMINISTRATOR ONLY.
 * Ordinary admins and buyers receive 403 Forbidden.
 */
export async function GET(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.authenticated || !auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator authentication required.' }, { status: 401 });
    }
    if (!auth.isOwner) {
      return NextResponse.json(
        { error: 'Forbidden. Activity Logs are restricted to the authorized owner-level administrator.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const adminId = searchParams.get('adminId') || undefined;
    const activityType = searchParams.get('activityType') || undefined;
    const notificationStatus = searchParams.get('notificationStatus') || undefined;
    const fromDate = searchParams.get('fromDate') || undefined;
    const toDate = searchParams.get('toDate') || undefined;
    const search = searchParams.get('search') || undefined;

    // Fetch filtered logs + unfiltered recent logs for accurate overview cards
    const [logs, allLogs, sessions, notificationSettings] = await Promise.all([
      listAuditLogs({
        adminId,
        activityType,
        notificationStatus,
        fromDate,
        toDate,
        search,
        limit: 300,
      }),
      listAuditLogs({ limit: 500 }),
      listAdminSessions(100),
      getNotificationSettings(),
    ]);

    const overview = {
      totalActivities: allLogs.length,
      adminLogins: allLogs.filter((l) => l.action_type === 'ADMIN_LOGIN' && l.status !== 'failed').length,
      activeSessions: sessions.filter((s) => s.session_status === 'active').length,
      productAdditions: allLogs
        .filter((l) =>
          ['PRODUCT_CREATED', 'PRODUCT_BULK_CREATED', 'CATALOGUE_PRODUCTS_CREATED'].includes(l.action_type) &&
          l.status !== 'failed'
        )
        .reduce((sum, l) => {
          const count = Array.isArray(l.metadata?.products) ? l.metadata.products.length : 1;
          return sum + count;
        }, 0),
      productEdits: allLogs.filter(
        (l) => ['PRODUCT_UPDATED', 'PRODUCT_BULK_UPDATED'].includes(l.action_type) && l.status !== 'failed'
      ).length,
      productDeletions: allLogs
        .filter((l) => ['PRODUCT_DELETED', 'PRODUCT_BULK_DELETED'].includes(l.action_type) && l.status !== 'failed')
        .reduce((sum, l) => {
          const count = Array.isArray(l.metadata?.products) ? l.metadata.products.length : 1;
          return sum + count;
        }, 0),
      catalogueUpdates: allLogs.filter(
        (l) => ['CATALOGUE_UPLOADED', 'CATALOGUE_REPLACED'].includes(l.action_type) && l.status !== 'failed'
      ).length,
      buyerActivities: allLogs.filter((l) => l.action_type.startsWith('BUYER_') && l.status !== 'failed').length,
      orderActivities: allLogs.filter((l) => l.action_type.startsWith('ORDER_') && l.status !== 'failed').length,
      failedNotifications: allLogs.filter((l) => l.notification_status === 'failed').length,
    };

    return NextResponse.json({
      logs,
      sessions,
      overview,
      notificationSettings,
      emailConfigured: isEmailProviderConfigured(),
      admins: PRE_AUTHORIZED_ADMINS.map((a) => ({
        id: a.id,
        name: a.name,
        email: a.email,
      })),
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}

/**
 * PUT /api/admin/activity-logs — OWNER-LEVEL ADMINISTRATOR ONLY.
 * Updates notification delivery recipient or category preferences.
 */
export async function PUT(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.authenticated || !auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator authentication required.' }, { status: 401 });
    }
    if (!auth.isOwner) {
      return NextResponse.json(
        { error: 'Forbidden. Only the website owner can modify notification settings.' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const prev = await getNotificationSettings();
    const emailCandidate = typeof body.notification_email === 'string' ? body.notification_email.trim() : prev.notification_email;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailCandidate)) {
      return NextResponse.json({ error: 'Valid notification email address is required.' }, { status: 400 });
    }

    const updated = await updateNotificationSettings({
      notification_email: emailCandidate,
      notify_on_login: typeof body.notify_on_login === 'boolean' ? body.notify_on_login : prev.notify_on_login,
      notify_on_logout: typeof body.notify_on_logout === 'boolean' ? body.notify_on_logout : prev.notify_on_logout,
      notify_on_product_changes:
        typeof body.notify_on_product_changes === 'boolean'
          ? body.notify_on_product_changes
          : prev.notify_on_product_changes,
      notify_on_catalogue_changes:
        typeof body.notify_on_catalogue_changes === 'boolean'
          ? body.notify_on_catalogue_changes
          : prev.notify_on_catalogue_changes,
      notify_on_buyer_changes:
        typeof body.notify_on_buyer_changes === 'boolean'
          ? body.notify_on_buyer_changes
          : prev.notify_on_buyer_changes,
      notify_on_order_changes:
        typeof body.notify_on_order_changes === 'boolean'
          ? body.notify_on_order_changes
          : prev.notify_on_order_changes,
      notify_on_security_changes:
        typeof body.notify_on_security_changes === 'boolean'
          ? body.notify_on_security_changes
          : prev.notify_on_security_changes,
    });

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'NOTIFICATION_SETTINGS_UPDATED',
      description: `Updated admin activity notification settings (recipient: ${updated.notification_email}).`,
      entityType: 'settings',
      entityId: 'admin_notification_settings',
      entityName: 'Notification Settings',
      oldValues: { notification_email: prev.notification_email },
      newValues: { notification_email: updated.notification_email },
      metadata: {
        email_subject_suffix: 'Notification Settings Updated',
        eyebrow: 'Security & Alerts',
        heading: 'NOTIFICATION SETTINGS UPDATED',
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ notificationSettings: updated, success: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
