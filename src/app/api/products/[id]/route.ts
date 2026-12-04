import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';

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

    const updated = await dataStore.updateProduct(params.id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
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

    const success = await dataStore.deleteProduct(params.id);
    return NextResponse.json({ success });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
