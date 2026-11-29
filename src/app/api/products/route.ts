import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { ProductStatus } from '@/types/database';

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

    // Sanitize text fields against XSS
    if (body.title) body.title = sanitizeHtml(body.title);
    if (body.description) body.description = sanitizeHtml(body.description);
    if (body.fabric) body.fabric = sanitizeHtml(body.fabric);

    const product = await dataStore.createProduct(body);
    return NextResponse.json({ product, success: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
