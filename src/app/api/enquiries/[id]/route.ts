import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';

/**
 * GET /api/enquiries/[id]
 * - Admin: any enquiry
 * - Approved buyer: only their own enquiry (IDOR protection)
 *
 * PUT /api/enquiries/[id]
 * - Admin only: update status/notes
 */

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const enquiry = await dataStore.getEnquiryById(params.id);
    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }

    // IDOR protection: buyers can only read their own enquiry
    if (!auth.isAdmin && enquiry.buyer_id !== auth.user!.id) {
      return NextResponse.json({ error: 'Access denied.' }, { status: 403 });
    }

    return NextResponse.json({ enquiry });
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

    const updated = await dataStore.updateEnquiryStatus(
      params.id,
      body.status,
      body.internal_notes || body.internalNotes,
      body.quotation_file_url || body.quotationFileUrl
    );
    if (!updated) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }

    return NextResponse.json({ enquiry: updated, success: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
