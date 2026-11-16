import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { ProductStatus } from '@/types/database';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userEmail = request.headers.get('x-user-email') || searchParams.get('user_email');
    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('search') || undefined;
    const statusParam = searchParams.get('status') || undefined;
    const isPublicPreview = searchParams.get('public_preview') === 'true';

    // Verify user role & approval status
    let user = null;
    if (userEmail) {
      user = await dataStore.getProfileByEmail(userEmail);
    }

    const isAdmin = user?.role === 'admin';
    const isApprovedBuyer = user?.role === 'buyer' && user.status === 'approved';

    // If request is for public preview on homepage
    if (isPublicPreview) {
      const featured = await dataStore.getProducts({
        status: 'published',
        featured: true,
      });
      // Sanitize fields: hide internal measurements & high-res private assets for unauthenticated users
      const publicTeasers = featured.map((p) => ({
        id: p.id,
        sku: p.sku,
        title: p.title,
        category: p.category,
        description: p.description,
        fabric: p.fabric,
        images: p.images?.slice(0, 1),
        is_featured: p.is_featured,
      }));
      return NextResponse.json({ products: publicTeasers });
    }

    // Direct access to catalogue requires Approved Buyer or Admin
    if (!isAdmin && !isApprovedBuyer) {
      return NextResponse.json(
        {
          error: 'Access Restricted. The full wholesale catalogue and garment specifications are reserved for verified wholesale buyers.',
          code: 'UNAPPROVED_ACCESS',
          requiresApproval: true,
        },
        { status: 403 }
      );
    }

    // Admins can filter by any status (including drafts, pending_review, archived)
    // Approved buyers can ONLY view published items
    const effectiveStatus: ProductStatus | 'all' = isAdmin
      ? ((statusParam as ProductStatus) || 'all')
      : 'published';

    const products = await dataStore.getProducts({
      status: effectiveStatus,
      category,
      search,
    });

    return NextResponse.json({ products });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userEmail = request.headers.get('x-user-email');
    if (!userEmail) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const user = await dataStore.getProfileByEmail(userEmail);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Administrator permissions required' }, { status: 403 });
    }

    const body = await request.json();
    const product = await dataStore.createProduct(body);

    return NextResponse.json({ product, success: true }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
