import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { BuyerStatus } from '@/types/database';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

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
      company:
        companies.find((c) => c.id === b.company_id) ||
        companies.find(
          (c) =>
            c.business_email &&
            b.email &&
            c.business_email.toLowerCase() === b.email.toLowerCase()
        ),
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

    const previousBuyer = await dataStore.getProfileById(profileId);
    const updated = await dataStore.updateBuyerStatus(profileId, status, notes);
    if (!updated) {
      return NextResponse.json({ error: 'Buyer not found.' }, { status: 404 });
    }

    const actionMap: Record<BuyerStatus, string> = {
      approved: 'BUYER_APPROVED',
      rejected: 'BUYER_REJECTED',
      suspended: 'BUYER_SUSPENDED',
      pending: 'BUYER_STATUS_CHANGED',
    };
    const actionLabel = status === 'approved' ? 'Approved' : status === 'rejected' ? 'Rejected' : status === 'suspended' ? 'Suspended' : 'Set to Pending';

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: actionMap[status as BuyerStatus] || 'BUYER_STATUS_CHANGED',
      description: `Buyer "${updated.full_name}" (${updated.email}) status changed from "${previousBuyer?.status || 'unknown'}" to "${updated.status}".`,
      entityType: 'buyer',
      entityId: updated.id,
      entityName: updated.full_name,
      oldValues: { status: previousBuyer?.status || 'unknown' },
      newValues: { status: updated.status },
      metadata: {
        email_subject_suffix: `Buyer ${actionLabel} — ${updated.full_name}`,
        eyebrow: 'Buyer Management',
        heading: `BUYER ACCOUNT ${actionLabel.toUpperCase()}`,
        extra_summary: `Buyer Email: ${updated.email}${notes ? ` | Notes: ${notes}` : ''}`,
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ buyer: updated, success: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const { searchParams } = new URL(request.url);
    const profileId =
      (body && typeof body.profileId === 'string' && body.profileId.trim()) ||
      searchParams.get('profileId') ||
      '';

    if (!profileId) {
      return NextResponse.json({ error: 'profileId is required.' }, { status: 400 });
    }

    const result = await dataStore.deleteBuyer(profileId);
    if (!result.deleted) {
      return NextResponse.json({ error: 'Buyer application not found.' }, { status: 404 });
    }

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'BUYER_DELETED',
      description: `Deleted buyer application "${result.buyer?.full_name || profileId}" (${result.buyer?.email || profileId}).`,
      entityType: 'buyer',
      entityId: profileId,
      entityName: result.buyer?.full_name || profileId,
      oldValues: result.buyer
        ? { email: result.buyer.email, status: result.buyer.status }
        : undefined,
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
