import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

function sanitizeText(input: unknown): string {
  return String(input || '').replace(/<[^>]*>/g, '').trim();
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';
    const statusParam = searchParams.get('status') as 'all' | 'active' | 'inactive' | null;
    const search = searchParams.get('search') || undefined;
    const includeCounts = searchParams.get('includeCounts') !== 'false';

    const allCategories = await dataStore.getCategories({ includeCounts: true });
    const stats = {
      total: allCategories.length,
      active: allCategories.filter((c) => c.is_active).length,
      inactive: allCategories.filter((c) => !c.is_active).length,
    };

    const categories = await dataStore.getCategories({
      activeOnly,
      status: statusParam || (activeOnly ? 'active' : 'all'),
      search,
      includeCounts,
    });

    return NextResponse.json({ categories, stats });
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
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const name = sanitizeText(body.name);
    if (!name) {
      return NextResponse.json({ error: 'Category name is required.' }, { status: 400 });
    }
    if (name.length > 80) {
      return NextResponse.json(
        { error: 'Category name must be 80 characters or fewer.' },
        { status: 400 }
      );
    }

    const category = await dataStore.createCategory({
      name,
      description: sanitizeText(body.description),
      image_url: typeof body.image_url === 'string' ? body.image_url.trim() : '',
      is_active: body.is_active !== false,
      display_order:
        body.display_order !== undefined && body.display_order !== ''
          ? Number(body.display_order)
          : undefined,
    });

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'CATEGORY_CREATED',
      description: `Created category "${category.name}" (${category.is_active ? 'Active' : 'Inactive'}).`,
      entityType: 'category',
      entityId: category.id,
      entityName: category.name,
      newValues: {
        name: category.name,
        is_active: category.is_active,
        display_order: category.display_order,
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ category, success: true }, { status: 201 });
  } catch (error: any) {
    const msg = error?.message || safeError(error);
    const isValidation =
      typeof msg === 'string' &&
      (msg.includes('already exists') || msg.includes('required'));
    return NextResponse.json({ error: msg }, { status: isValidation ? 400 : 500 });
  }
}
