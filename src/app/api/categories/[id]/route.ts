import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

function sanitizeText(input: unknown): string {
  return String(input || '').replace(/<[^>]*>/g, '').trim();
}

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const category = await dataStore.getCategoryById(params.id);
    if (!category) {
      return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
    }
    return NextResponse.json({ category });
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
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const previous = await dataStore.getCategoryById(params.id);
    if (!previous) {
      return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
    }

    const updates: Record<string, any> = {};
    if (body.name !== undefined) {
      const cleaned = sanitizeText(body.name);
      if (!cleaned) {
        return NextResponse.json({ error: 'Category name cannot be empty.' }, { status: 400 });
      }
      if (cleaned.length > 80) {
        return NextResponse.json(
          { error: 'Category name must be 80 characters or fewer.' },
          { status: 400 }
        );
      }
      updates.name = cleaned;
    }
    if (body.description !== undefined) {
      updates.description = sanitizeText(body.description);
    }
    if (body.image_url !== undefined) {
      updates.image_url = typeof body.image_url === 'string' ? body.image_url.trim() : '';
    }
    if (body.is_active !== undefined) {
      updates.is_active = Boolean(body.is_active);
    }
    if (body.display_order !== undefined && body.display_order !== '') {
      updates.display_order = Number(body.display_order);
    }

    const result = await dataStore.updateCategory(params.id, updates);
    if (!result) {
      return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
    }

    const actionDesc =
      result.previousName !== result.category.name
        ? `Renamed category "${result.previousName}" to "${result.category.name}" (${result.renamedProductsCount} product(s) updated).`
        : `Updated category "${result.category.name}" (${result.category.is_active ? 'Active' : 'Inactive'}).`;

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'CATEGORY_UPDATED',
      description: actionDesc,
      entityType: 'category',
      entityId: result.category.id,
      entityName: result.category.name,
      oldValues: {
        name: previous.name,
        is_active: previous.is_active,
        display_order: previous.display_order,
      },
      newValues: {
        name: result.category.name,
        is_active: result.category.is_active,
        display_order: result.category.display_order,
      },
      metadata: {
        renamedProductsCount: result.renamedProductsCount,
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({
      category: result.category,
      renamedProductsCount: result.renamedProductsCount,
      success: true,
    });
  } catch (error: any) {
    const msg = error?.message || safeError(error);
    const isValidation =
      typeof msg === 'string' &&
      (msg.includes('already exists') || msg.includes('empty'));
    return NextResponse.json({ error: msg }, { status: isValidation ? 400 : 500 });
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

    const body = await request.json().catch(() => ({}));
    const { searchParams } = new URL(request.url);
    const reassignToCategoryId =
      (body && typeof body.reassignToCategoryId === 'string' && body.reassignToCategoryId.trim()) ||
      searchParams.get('reassignToCategoryId') ||
      undefined;

    const result = await dataStore.deleteCategory(params.id, reassignToCategoryId);

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'CATEGORY_DELETED',
      description:
        result.reassignedCount > 0
          ? `Deleted category "${result.deletedCategory.name}" and reassigned ${result.reassignedCount} product(s) to "${result.reassignedTo}".`
          : `Deleted unused category "${result.deletedCategory.name}".`,
      entityType: 'category',
      entityId: result.deletedCategory.id,
      entityName: result.deletedCategory.name,
      oldValues: {
        name: result.deletedCategory.name,
        product_count: result.reassignedCount,
      },
      metadata: {
        reassignedCount: result.reassignedCount,
        reassignedTo: result.reassignedTo,
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      reassignedCount: result.reassignedCount,
      reassignedTo: result.reassignedTo,
    });
  } catch (error: any) {
    const msg = error?.message || safeError(error);
    const isClientError =
      typeof msg === 'string' &&
      (msg.includes('Cannot delete') ||
        msg.includes('Reassignment') ||
        msg.includes('not found'));
    return NextResponse.json(
      { error: msg },
      { status: msg.includes('not found') ? 404 : isClientError ? 400 : 500 }
    );
  }
}
