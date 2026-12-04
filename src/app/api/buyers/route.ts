import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { BuyerStatus } from '@/types/database';

/**
 * GET /api/buyers — Admin only: list all buyer profiles.
 * PUT /api/buyers — Admin only: update buyer approval status.
 */

export async function GET(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const status = (searchParams.get('status') as BuyerStatus) || undefined;

    const buyers = await dataStore.getProfiles({ role: 'buyer', status });
    const companies = await dataStore.getCompanies();

    const buyersWithCompany = buyers.map((b) => ({
      ...b,
      company: companies.find((c) => c.id === b.company_id),
    }));

    return NextResponse.json({ buyers: buyersWithCompany });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });

    const { profileId, status, notes } = body;

    if (!profileId || !status) {
      return NextResponse.json({ error: 'profileId and status are required.' }, { status: 400 });
    }

    // Validate status is a known value
    const validStatuses: BuyerStatus[] = ['pending', 'approved', 'rejected', 'suspended'];
    if (!validStatuses.includes(status as BuyerStatus)) {
      return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 });
    }

    const updated = await dataStore.updateBuyerStatus(profileId, status, notes);
    if (!updated) {
      return NextResponse.json({ error: 'Buyer not found.' }, { status: 404 });
    }

    return NextResponse.json({ buyer: updated, success: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
