import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { ProductStatus } from '@/types/database';

/**
 * POST /api/products/bulk — Admin only.
 * Handles bulk delete or bulk status updates for arbitrarily large selections
 * in efficient database batches without hitting client/serverless request limits.
 */
export async function POST(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.ids) || body.ids.length === 0) {
      return NextResponse.json({ error: 'Product IDs array is required.' }, { status: 400 });
    }

    const ids: string[] = body.ids.map((id: unknown) => String(id));
    const action = body.action;

    if (action === 'delete') {
      const result = await dataStore.bulkDeleteProducts(ids);
      return NextResponse.json({ success: true, deletedCount: result.deletedCount });
    }

    if (action === 'status') {
      const status = body.status as ProductStatus;
      const allowed: ProductStatus[] = ['published', 'draft', 'pending_review', 'archived', 'processing'];
      if (!allowed.includes(status)) {
        return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 });
      }
      const result = await dataStore.bulkUpdateProductStatus(ids, status);
      return NextResponse.json({ success: true, updatedCount: result.updatedCount });
    }

    return NextResponse.json({ error: 'Unsupported bulk action.' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
