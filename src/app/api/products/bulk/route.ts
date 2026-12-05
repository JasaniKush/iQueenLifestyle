import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { ProductStatus } from '@/types/database';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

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
    const ip = extractSafeIp(request);

    // Snapshot product metadata before mutation so historical audit logs stay intact
    const allProducts = await dataStore.getProducts({ status: 'all' });
    const idSet = new Set(ids);
    const affectedProducts = allProducts
      .filter((p) => idSet.has(p.id))
      .map((p) => ({ id: p.id, name: p.title, sku: p.sku, status: p.status }));

    if (action === 'delete') {
      const result = await dataStore.bulkDeleteProducts(ids);
      if (result.deletedCount > 0) {
        const snapshot =
          affectedProducts.length > 0
            ? affectedProducts
            : ids.map((id) => ({ id, name: id }));
        await recordAdminAuditEvent({
          admin: auth.user!,
          sessionId: auth.sessionId,
          activityType: 'PRODUCT_BULK_DELETED',
          description: `Bulk deleted ${result.deletedCount} product(s).`,
          entityType: 'product',
          entityId: ids.slice(0, 10).join(','),
          entityName: `${result.deletedCount} Products`,
          oldValues: { deleted_count: result.deletedCount, products: snapshot },
          metadata: {
            products: snapshot,
            affected_count: result.deletedCount,
          },
          ipAddress: ip,
          status: 'success',
        });
      }
      return NextResponse.json({ success: true, deletedCount: result.deletedCount });
    }

    if (action === 'status') {
      const status = body.status as ProductStatus;
      const allowed: ProductStatus[] = ['published', 'draft', 'pending_review', 'archived', 'processing'];
      if (!allowed.includes(status)) {
        return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 });
      }
      const result = await dataStore.bulkUpdateProductStatus(ids, status);
      if (result.updatedCount > 0) {
        const snapshot =
          affectedProducts.length > 0
            ? affectedProducts
            : ids.map((id) => ({ id, name: id }));
        await recordAdminAuditEvent({
          admin: auth.user!,
          sessionId: auth.sessionId,
          activityType: 'PRODUCT_BULK_UPDATED',
          description: `Bulk updated ${result.updatedCount} product(s) status to "${status}".`,
          entityType: 'product',
          entityId: ids.slice(0, 10).join(','),
          entityName: `${result.updatedCount} Products`,
          newValues: { status },
          metadata: {
            new_status: status,
            products: snapshot,
            affected_count: result.updatedCount,
          },
          ipAddress: ip,
          status: 'success',
        });
      }
      return NextResponse.json({ success: true, updatedCount: result.updatedCount });
    }

    return NextResponse.json({ error: 'Unsupported bulk action.' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
