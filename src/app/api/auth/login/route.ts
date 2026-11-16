import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const profile = await dataStore.getProfileByEmail(email);

    if (!profile) {
      return NextResponse.json(
        { error: 'No account found with this email address. Please register as a wholesale buyer.' },
        { status: 404 }
      );
    }

    let company = null;
    if (profile.company_id) {
      company = await dataStore.getCompanyById(profile.company_id);
    }

    return NextResponse.json({
      profile,
      company,
      message: 'Authentication successful',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
