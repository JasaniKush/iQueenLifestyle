import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { EnquiryStatus } from '@/types/database';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const enquiry = await dataStore.getEnquiryById(params.id);
    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }
    return NextResponse.json({ enquiry });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { status, internal_notes, quotation_file_url } = body;

    const updated = await dataStore.updateEnquiryStatus(
      params.id,
      status as EnquiryStatus,
      internal_notes,
      quotation_file_url
    );

    if (!updated) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    return NextResponse.json({ enquiry: updated, success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
