import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET() {
  try {
    const collections = await dataStore.getCollections();
    return NextResponse.json({ collections });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userEmail = request.headers.get('x-user-email');
    const user = userEmail ? await dataStore.getProfileByEmail(userEmail) : null;

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin privileges required' }, { status: 403 });
    }

    const body = await request.json();
    const collection = await dataStore.createCollection(body);
    return NextResponse.json({ collection }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
