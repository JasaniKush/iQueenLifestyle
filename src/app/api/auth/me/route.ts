import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ profile: null }, { status: 200 });
    }

    const profile = await dataStore.getProfileByEmail(email);
    if (!profile) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let company = null;
    if (profile.company_id) {
      company = await dataStore.getCompanyById(profile.company_id);
    }

    return NextResponse.json({ profile, company });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
