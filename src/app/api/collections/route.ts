import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

/**
 * GET /api/collections — public
 * POST /api/collections — Admin only
 */

export async function GET() {
  try {
    const collections = await dataStore.getCollections();
    return NextResponse.json({ collections });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });

    const collection = await dataStore.createCollection(body);

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'COLLECTION_CREATED',
      description: `Created collection "${collection.title}" (/${collection.slug}).`,
      entityType: 'collection',
      entityId: collection.id,
      entityName: collection.title,
      newValues: { title: collection.title, slug: collection.slug, season_year: collection.season_year },
      metadata: {
        email_subject_suffix: `Collection Created — ${collection.title}`,
        eyebrow: 'Collection Management',
        heading: 'COLLECTION CREATED',
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ collection }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
