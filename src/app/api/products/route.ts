import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { ProductStatus } from '@/types/database';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

/**
 * GET /api/products
 * - Public: returns published + featured for public_preview=true
 * - Approved buyer/admin: full published catalogue
 * - Admin: can filter by any status
 *
 * POST /api/products — Admin only
 */

function sanitizeHtml(input: string): string {
  return input.replace(/<[^>]*>/g, '').trim();
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('search') || undefined;
    const statusParam = searchParams.get('status') || undefined;
    const isPublicPreview = searchParams.get('public_preview') === 'true';

    const auth = await verifyRequest(request);
    const { isAdmin, isApprovedBuyer } = auth;

    // Public preview: featured published products only, stripped fields
    if (isPublicPreview) {
      const featured = await dataStore.getProducts({ status: 'published', featured: true });
      const publicTeasers = featured.map((p) => ({
        id: p.id,
        sku: p.sku,
        title: p.title,
        category: p.category,
        description: p.description,
        fabric: p.fabric,
        images: p.images?.slice(0, 1),
        is_featured: p.is_featured,
        variants: p.variants,
        show_price: Boolean(p.show_price),
        ...(p.show_price && p.wholesale_price
          ? { wholesale_price: p.wholesale_price, price_currency: p.price_currency }
          : {}),
      }));
      return NextResponse.json({ products: publicTeasers });
    }

    const effectiveStatus: ProductStatus | 'all' = isAdmin
      ? ((statusParam as ProductStatus) || 'all')
      : 'published';

    let products = await dataStore.getProducts({ status: effectiveStatus, category, search });

    // Strip internal measurements for non-admin, non-approved-buyer visitors
    if (!isAdmin && !isApprovedBuyer) {
      products = products.map((p) => ({
        ...p,
        bust_measurements: undefined,
        waist_measurements: undefined,
        hip_measurements: undefined,
      }));
    }

    // Per-product price visibility: for non-admin responses, hide prices on any product with show_price OFF
    if (!isAdmin) {
      products = products.map((p) =>
        p.show_price
          ? { ...p, show_price: true }
          : {
              ...p,
              show_price: false,
              wholesale_price: undefined,
              price_currency: undefined,
            }
      );
    }

    return NextResponse.json({ products });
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

    const ip = extractSafeIp(request);

    const activeCategories = await dataStore.getCategories({ activeOnly: true, includeCounts: false });
    const activeByName = new Map(
      activeCategories.map((c) => [c.name.trim().toLowerCase(), c])
    );

    const resolveActiveCategory = (rawCategory: unknown) => {
      const cleaned = sanitizeHtml(String(rawCategory || ''));
      if (!cleaned) return null;
      const lower = cleaned.toLowerCase();
      const alias =
        lower === 'tops & blouses' || lower === 'tops and blouses'
          ? 'tops'
          : lower === 'tops & shirts' || lower === 'tops and shirts'
          ? 'shirts'
          : lower;
      return activeByName.get(alias) || null;
    };

    // Support both single manual product creation and multi-item array creation
    if (Array.isArray(body.products) || Array.isArray(body)) {
      const rawItems = Array.isArray(body) ? body : body.products;
      if (rawItems.length === 0) {
        return NextResponse.json({ error: 'Products array cannot be empty.' }, { status: 400 });
      }
      const created = [];
      for (const item of rawItems) {
        if (item.title) item.title = sanitizeHtml(item.title);
        if (item.description) item.description = sanitizeHtml(item.description);
        if (item.fabric) item.fabric = sanitizeHtml(item.fabric);
        if (item.category) {
          const matchedCat = resolveActiveCategory(item.category);
          if (!matchedCat) {
            return NextResponse.json(
              { error: `Category "${sanitizeHtml(String(item.category))}" is inactive or does not exist.` },
              { status: 400 }
            );
          }
          item.category = matchedCat.name;
          item.category_id = matchedCat.id;
        }
        created.push(await dataStore.createProduct(item));
      }

      await recordAdminAuditEvent({
        admin: auth.user!,
        sessionId: auth.sessionId,
        activityType: 'PRODUCT_BULK_CREATED',
        description: `${auth.user!.full_name.replace(' (Administrator)', '')} manually added ${created.length} product(s).`,
        entityType: 'product',
        entityId: created.map((p) => p.id).join(','),
        entityName: `${created.length} Products`,
        newValues: { count: created.length },
        metadata: {
          creation_method: 'Manual',
          products: created.map((p) => ({ id: p.id, name: p.title, sku: p.sku })),
        },
        ipAddress: ip,
        status: 'success',
      });

      return NextResponse.json({ products: created, count: created.length, success: true }, { status: 201 });
    }

    // Validate selected category is active for newly created single product
    if (body.category) {
      const matchedCat = resolveActiveCategory(body.category);
      if (!matchedCat) {
        return NextResponse.json(
          { error: `Category "${sanitizeHtml(String(body.category))}" is inactive or does not exist. Please select an active category.` },
          { status: 400 }
        );
      }
      body.category = matchedCat.name;
      body.category_id = matchedCat.id;
    }

    // Sanitize text fields against XSS
    if (body.title) body.title = sanitizeHtml(body.title);
    if (body.description) body.description = sanitizeHtml(body.description);
    if (body.fabric) body.fabric = sanitizeHtml(body.fabric);
    if (body.wholesale_price !== undefined) {
      body.wholesale_price = sanitizeHtml(String(body.wholesale_price));
    }
    if (body.price_currency !== undefined) {
      body.price_currency = sanitizeHtml(String(body.price_currency));
    }
    body.show_price = Boolean(body.show_price ?? false);

    const product = await dataStore.createProduct(body);

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'PRODUCT_CREATED',
      description: `${auth.user!.full_name.replace(' (Administrator)', '')} manually added product "${product.title}" (${product.sku}).`,
      entityType: 'product',
      entityId: product.id,
      entityName: product.title,
      newValues: { title: product.title, sku: product.sku, category: product.category, status: product.status },
      metadata: {
        sku: product.sku,
        creation_method: 'Manual',
        products: [{ id: product.id, name: product.title, sku: product.sku }],
      },
      ipAddress: ip,
      status: 'success',
    });

    return NextResponse.json({ product, success: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
