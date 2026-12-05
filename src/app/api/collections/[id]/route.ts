import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';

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

    const updated = await dataStore.updateCollection(params.id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Collection not found.' }, { status: 404 });
    }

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

    const success = await dataStore.deleteCollection(params.id);
    if (!success) {
      return NextResponse.json({ error: 'Collection not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
