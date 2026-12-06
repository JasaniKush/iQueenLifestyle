import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { computeProductChanges, extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyRequest(request);
    const { isAdmin, isApprovedBuyer } = auth;

    const product = await dataStore.getProductById(params.id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Archived products are hidden from non-admin buyers
    if (!isAdmin && product.status === 'archived') {
      return NextResponse.json({ error: 'Product is archived' }, { status: 404 });
    }

    // For public visitors and pending buyers, sanitize restricted internal measurements
    let sanitizedProduct = { ...product };
    if (!isAdmin && !isApprovedBuyer) {
      sanitizedProduct = {
        ...product,
        bust_measurements: undefined,
        waist_measurements: undefined,
        hip_measurements: undefined,
      };
    }

    // Per-product price visibility: hide price fields from non-admin responses when this product's show_price is OFF
    if (!isAdmin && !product.show_price) {
      sanitizedProduct = {
        ...sanitizedProduct,
        show_price: false,
        wholesale_price: undefined,
        price_currency: undefined,
      };
    }

    return NextResponse.json({
      product: sanitizedProduct,
      isRestricted: !isAdmin && !isApprovedBuyer,
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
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
    if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });

    const previous = await dataStore.getProductById(params.id);
    if (!previous) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const updated = await dataStore.updateProduct(params.id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const changes = computeProductChanges(previous, updated);
    if (changes.length > 0) {
      const oldValues: Record<string, any> = {};
      const newValues: Record<string, any> = {};
      for (const c of changes) {
        oldValues[c.field] = c.previousValue;
        newValues[c.field] = c.updatedValue;
      }

      await recordAdminAuditEvent({
        admin: auth.user!,
        sessionId: auth.sessionId,
        activityType: 'PRODUCT_UPDATED',
        description: `Updated "${updated.title}" (${changes.map((c) => c.label).join(', ')}).`,
        entityType: 'product',
        entityId: updated.id,
        entityName: updated.title,
        oldValues,
        newValues,
        metadata: {
          sku: updated.sku,
          changes,
        },
        ipAddress: extractSafeIp(request),
        status: 'success',
      });
    }

    return NextResponse.json({ product: updated, success: true });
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

    const existing = await dataStore.getProductById(params.id);
    const success = await dataStore.deleteProduct(params.id);

    if (success && existing) {
      await recordAdminAuditEvent({
        admin: auth.user!,
        sessionId: auth.sessionId,
        activityType: 'PRODUCT_DELETED',
        description: `Permanently deleted product "${existing.title}" (${existing.sku}).`,
        entityType: 'product',
        entityId: existing.id,
        entityName: existing.title,
        oldValues: {
          sku: existing.sku,
          title: existing.title,
          category: existing.category,
          fabric: existing.fabric,
          status: existing.status,
        },
        metadata: {
          sku: existing.sku,
          products: [{ id: existing.id, name: existing.title, sku: existing.sku }],
        },
        ipAddress: extractSafeIp(request),
        status: 'success',
      });
    }

    return NextResponse.json({ success });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
