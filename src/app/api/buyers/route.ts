import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { BuyerStatus } from '@/types/database';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = (searchParams.get('status') as BuyerStatus) || undefined;

    const buyers = await dataStore.getProfiles({ role: 'buyer', status });
    const companies = await dataStore.getCompanies();

    const buyersWithCompany = buyers.map((b) => ({
      ...b,
      company: companies.find((c) => c.id === b.company_id),
    }));

    return NextResponse.json({ buyers: buyersWithCompany });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { profileId, status, notes } = body;

    if (!profileId || !status) {
      return NextResponse.json({ error: 'profileId and status are required' }, { status: 400 });
    }

    const updated = await dataStore.updateBuyerStatus(profileId, status, notes);

    if (!updated) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    return NextResponse.json({ buyer: updated, success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
