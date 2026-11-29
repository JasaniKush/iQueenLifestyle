/**
 * GET /api/admin/uploads — Admin only.
 * Returns the history of catalogue uploads for the admin dashboard.
 */

import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';

export async function GET(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const uploads = await dataStore.getUploads();
    return NextResponse.json({ uploads });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
