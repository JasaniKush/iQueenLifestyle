import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { EnquiryStatus } from '@/types/database';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const buyerId = searchParams.get('buyer_id') || undefined;
    const status = (searchParams.get('status') as EnquiryStatus) || undefined;

    const enquiries = await dataStore.getEnquiries({ buyerId, status });
    return NextResponse.json({ enquiries });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      buyerId,
      companyId,
      destinationCountry,
      message,
      preferredShippingMethod,
      items,
    } = body;

    if (!buyerId || !destinationCountry || !items || !items.length) {
      return NextResponse.json(
        { error: 'Buyer ID, destination country, and at least one quotation line item are required.' },
        { status: 400 }
      );
    }

    const enquiry = await dataStore.createEnquiry({
      buyerId,
      companyId,
      destinationCountry,
      message,
      preferredShippingMethod,
      items,
    });

    return NextResponse.json({ enquiry, success: true }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
