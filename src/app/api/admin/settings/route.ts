import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

export async function GET(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }
    const settings = await dataStore.getSiteSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin || !auth.user) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const previous = await dataStore.getSiteSettings();
    const updated = await dataStore.updateSiteSettings(body);

    await recordAdminAuditEvent({
      admin: auth.user,
      sessionId: auth.sessionId,
      activityType: 'SETTINGS_UPDATED',
      description: 'Updated company and export platform settings.',
      entityType: 'settings',
      entityId: 'site_settings',
      entityName: updated.company_name,
      oldValues: {
        contact_email: previous.contact_email,
        whatsapp_number: previous.whatsapp_number,
        min_order_quantity_default: previous.min_order_quantity_default,
      },
      newValues: {
        contact_email: updated.contact_email,
        whatsapp_number: updated.whatsapp_number,
        min_order_quantity_default: updated.min_order_quantity_default,
      },
      metadata: {
        email_subject_suffix: 'Platform Settings Updated',
        eyebrow: 'Settings Updated',
        heading: 'PLATFORM SETTINGS UPDATED',
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ settings: updated, success: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
