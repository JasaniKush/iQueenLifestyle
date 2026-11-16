import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const userEmail = request.headers.get('x-user-email');
    let user = null;
    if (userEmail) {
      user = await dataStore.getProfileByEmail(userEmail);
    }

    const isAdmin = user?.role === 'admin';
    const isApprovedBuyer = user?.role === 'buyer' && user.status === 'approved';

    if (!isAdmin && !isApprovedBuyer) {
      return NextResponse.json(
        { error: 'Private specification view restricted to approved wholesale partners.' },
        { status: 403 }
      );
    }

    const product = await dataStore.getProductById(params.id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Unapproved buyers cannot see drafts or pending products
    if (!isAdmin && product.status !== 'published') {
      return NextResponse.json({ error: 'Product not published' }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const userEmail = request.headers.get('x-user-email');
    const user = userEmail ? await dataStore.getProfileByEmail(userEmail) : null;

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Administrator access required' }, { status: 403 });
    }

    const body = await request.json();
    const updated = await dataStore.updateProduct(params.id, body);

    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product: updated, success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const userEmail = request.headers.get('x-user-email');
    const user = userEmail ? await dataStore.getProfileByEmail(userEmail) : null;

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Administrator access required' }, { status: 403 });
    }

    const success = await dataStore.deleteProduct(params.id);
    return NextResponse.json({ success });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
