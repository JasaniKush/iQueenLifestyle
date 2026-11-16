import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { generateBrandedCataloguePdf } from '@/lib/pdf-generator';

export async function POST(request: Request) {
  try {
    const { productIds, collectionSlug, title, subtitle } = await request.json();

    let products = [];
    if (productIds && productIds.length > 0) {
      for (const id of productIds) {
        const p = await dataStore.getProductById(id);
        if (p) products.push(p);
      }
    } else {
      products = await dataStore.getProducts({ status: 'published' });
    }

    if (products.length === 0) {
      return NextResponse.json({ error: 'No products selected for catalogue' }, { status: 400 });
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
  } catch (error: any) {
    console.error('PDF generation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
