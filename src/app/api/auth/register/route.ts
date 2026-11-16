import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      fullName,
      email,
      phone,
      companyName,
      businessType,
      country,
      website,
      yearsInBusiness,
      expectedOrderVolume,
    } = body;

    // Strict validation
    if (!fullName || !email || !phone || !companyName || !businessType || !country) {
      return NextResponse.json(
        { error: 'Please fill in all required company and buyer profile fields.' },
        { status: 400 }
      );
    }

    // Check if email already registered
    const existing = await dataStore.getProfileByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email address is already registered.' },
        { status: 409 }
      );
    }

    // Create registration (Default status: pending)
    const result = await dataStore.createBuyerRegistration({
      fullName,
      email,
      phone,
      companyName,
      businessType,
      country,
      website,
      yearsInBusiness: yearsInBusiness ? parseInt(yearsInBusiness) : 1,
      expectedOrderVolume,
    });

    return NextResponse.json({
      success: true,
      profile: result.profile,
      company: result.company,
      message:
        'Your wholesale buyer application has been submitted successfully. Our export verification team will review your business credentials and activate your catalogue access within 24 business hours.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
