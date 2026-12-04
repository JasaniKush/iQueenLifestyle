import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { generateBrandedCataloguePdf } from '@/lib/pdf-generator';

/**
 * POST /api/pdf/generate — Admin only.
 * Generates a branded catalogue PDF for the given product IDs.
 */
export async function POST(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });

    const { productIds, collectionSlug, title, subtitle } = body;

    let products = [];
    if (Array.isArray(productIds) && productIds.length > 0) {
      for (const id of productIds) {
        const p = await dataStore.getProductById(id);
        if (p) products.push(p);
      }
    } else {
      products = await dataStore.getProducts({ status: 'published' });
    }

    if (products.length === 0) {
      return NextResponse.json({ error: 'No products selected for catalogue.' }, { status: 400 });
    }

    const settings = await dataStore.getSiteSettings();
    const pdfBlob = await generateBrandedCataloguePdf({
      title: title || 'International Export Wholesale Lookbook',
      subtitle: subtitle || 'Western Ready-to-Wear Premium Collection',
      products,
      settings,
      season: '2026/2027',
    });

    const arrayBuffer = await pdfBlob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="iQueen_Lifestyle_Catalogue_${Date.now()}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
