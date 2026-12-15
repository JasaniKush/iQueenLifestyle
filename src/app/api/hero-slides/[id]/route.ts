import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

function sanitizeText(input: unknown, maxLen = 400): string {
  return String(input || '').replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const updates: Record<string, any> = {};
    if (body.image_url !== undefined) {
      updates.image_url = typeof body.image_url === 'string' ? body.image_url.trim() : '';
    }
    if (body.mobile_image_url !== undefined) {
      updates.mobile_image_url =
        typeof body.mobile_image_url === 'string' ? body.mobile_image_url.trim() : '';
    }
    if (body.heading !== undefined) updates.heading = sanitizeText(body.heading, 180);
    if (body.subtitle !== undefined) updates.subtitle = sanitizeText(body.subtitle, 500);
    if (body.cta_text !== undefined) updates.cta_text = sanitizeText(body.cta_text, 60);
    if (body.cta_url !== undefined) {
      updates.cta_url = typeof body.cta_url === 'string' ? body.cta_url.trim() : '';
    }
    if (body.secondary_cta_text !== undefined) {
      updates.secondary_cta_text = sanitizeText(body.secondary_cta_text, 60);
    }
    if (body.secondary_cta_url !== undefined) {
      updates.secondary_cta_url =
        typeof body.secondary_cta_url === 'string' ? body.secondary_cta_url.trim() : '';
    }
    if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);
    if (body.display_order !== undefined && body.display_order !== '') {
      updates.display_order = Number(body.display_order);
    }

    const updated = await dataStore.updateHeroSlide(params.id, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Hero slide not found.' }, { status: 404 });
    }

    revalidatePath('/');

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'HERO_SLIDE_UPDATED',
      description: `Updated homepage hero slide "${updated.heading || updated.id}" (${updated.is_active ? 'Active' : 'Disabled'}).`,
      entityType: 'hero_slide',
      entityId: updated.id,
      entityName: updated.heading || 'Hero Slide',
      newValues: {
        image_url: updated.image_url,
        is_active: updated.is_active,
        display_order: updated.display_order,
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ slide: updated, success: true });
  } catch (error: any) {
    const msg = error?.message || safeError(error);
    const isClientErr =
      typeof msg === 'string' &&
      (msg.includes('At least one') ||
        msg.includes('required') ||
        msg.includes('invalid') ||
        msg.includes('valid'));
    return NextResponse.json({ error: msg }, { status: isClientErr ? 400 : 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const result = await dataStore.deleteHeroSlide(params.id);

    revalidatePath('/');

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'HERO_SLIDE_DELETED',
      description: `Deleted homepage hero slide "${result.deletedSlide.heading || result.deletedSlide.id}".`,
      entityType: 'hero_slide',
      entityId: result.deletedSlide.id,
      entityName: result.deletedSlide.heading || 'Hero Slide',
      oldValues: {
        image_url: result.deletedSlide.image_url,
        heading: result.deletedSlide.heading,
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    const msg = error?.message || safeError(error);
    const isClientErr =
      typeof msg === 'string' &&
      (msg.includes('Cannot delete') || msg.includes('At least one') || msg.includes('not found'));
    return NextResponse.json(
      { error: msg },
      { status: msg.includes('not found') ? 404 : isClientErr ? 400 : 500 }
    );
  }
}
