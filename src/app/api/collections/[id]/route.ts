import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

/**
 * PUT /api/collections/[id] — Admin only.
 * DELETE /api/collections/[id] — Admin only.
 */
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
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const allCollections = await dataStore.getCollections();
    const prev = allCollections.find((c) => c.id === params.id);

    const updated = await dataStore.updateCollection(params.id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Collection not found.' }, { status: 404 });
    }

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'COLLECTION_UPDATED',
      description: `Updated collection "${updated.title}" (/${updated.slug}).`,
      entityType: 'collection',
      entityId: updated.id,
      entityName: updated.title,
      oldValues: prev ? { title: prev.title, slug: prev.slug, is_published: prev.is_published } : {},
      newValues: { title: updated.title, slug: updated.slug, is_published: updated.is_published },
      metadata: {
        email_subject_suffix: `Collection Updated — ${updated.title}`,
        eyebrow: 'Collection Management',
        heading: 'COLLECTION UPDATED',
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ collection: updated, success: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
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

    const allCollections = await dataStore.getCollections();
    const existing = allCollections.find((c) => c.id === params.id);

    const success = await dataStore.deleteCollection(params.id);
    if (!success) {
      return NextResponse.json({ error: 'Collection not found.' }, { status: 404 });
    }

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'COLLECTION_DELETED',
      description: `Deleted collection "${existing?.title || params.id}".`,
      entityType: 'collection',
      entityId: params.id,
      entityName: existing?.title || params.id,
      oldValues: existing ? { title: existing.title, slug: existing.slug } : {},
      metadata: {
        email_subject_suffix: `Collection Deleted — ${existing?.title || params.id}`,
        eyebrow: 'Collection Management',
        heading: 'COLLECTION DELETED',
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
