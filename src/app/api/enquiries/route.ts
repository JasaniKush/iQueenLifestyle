import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { EnquiryStatus } from '@/types/database';

/**
 * GET /api/enquiries
 * - Admin: all enquiries (or filter by buyer_id/status)
 * - Approved buyer: only their own enquiries
 *
 * POST /api/enquiries — Approved buyers only; server validates buyer identity from session
 */

function sanitizeText(input: string, maxLen = 2000): string {
  return input.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

export async function GET(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = (searchParams.get('status') as EnquiryStatus) || undefined;

    let buyerId: string | undefined;
    if (auth.isAdmin) {
      // Admin can filter by any buyer
      buyerId = searchParams.get('buyer_id') || undefined;
    } else {
      // Non-admins can only see their own enquiries
      buyerId = auth.user!.id;
    }

    const enquiries = await dataStore.getEnquiries({ buyerId, status });
    return NextResponse.json({ enquiries });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    if (!auth.isApprovedBuyer && !auth.isAdmin) {
      return NextResponse.json(
        {
          error:
            'Bulk RFQ submission is restricted to approved wholesale accounts. Your account status is currently pending verification.',
          status: auth.user?.status,
        },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });

    const { destinationCountry, message, preferredShippingMethod, items } = body;

    if (!destinationCountry || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Destination country and at least one quotation line item are required.' },
        { status: 400 }
      );
    }

    // Server-enforced: buyer ID always comes from the verified session, never from request body
    const buyerId = auth.user!.id;
    const companyId = auth.user!.company_id || undefined;

    // Validate and aggregate line items, checking positive integer quantities
    const aggregatedItems: any[] = [];
    let totalOrderPieces = 0;

    for (const rawItem of items) {
      const pId = rawItem.productId || rawItem.product_id;
      if (!pId || typeof pId !== 'string') {
        return NextResponse.json({ error: 'Each quotation item must have a valid productId.' }, { status: 400 });
      }

      // Verify product exists in data store
      const product = await dataStore.getProductById(pId);
      if (!product) {
        return NextResponse.json({ error: `Product ID "${pId}" is invalid or does not exist.` }, { status: 400 });
      }

      const qty = Number(rawItem.requested_quantity ?? rawItem.quantity);
      if (!Number.isInteger(qty) || qty <= 0 || qty > 100_000) {
        return NextResponse.json(
          { error: `Invalid quantity ${qty}. Each line item must be a positive whole integer between 1 and 100,000.` },
          { status: 400 }
        );
      }

      const color = sanitizeText(String(rawItem.requested_color || rawItem.requestedColor || rawItem.color || 'Standard'), 50);
      const size = sanitizeText(String(rawItem.requested_size || rawItem.requestedSize || rawItem.size || 'M'), 30);
      const targetPriceNote = rawItem.target_price_note || rawItem.targetPriceNote ? sanitizeText(String(rawItem.target_price_note || rawItem.targetPriceNote), 200) : undefined;

      // Merge duplicate variant combinations to prevent cart duplicates
      const existingIdx = aggregatedItems.findIndex(
        (it) => it.productId === pId && it.requested_color === color && it.requested_size === size
      );

      if (existingIdx > -1) {
        aggregatedItems[existingIdx].requested_quantity += qty;
      } else {
        aggregatedItems.push({
          productId: pId,
          product_id: pId,
          requested_color: color,
          requested_size: size,
          requested_quantity: qty,
          quantity: qty,
          target_price_note: targetPriceNote,
        });
      }

      totalOrderPieces += qty;
    }

    // Enforce combined cart wholesale MOQ = 100 pieces across all items & designs
    if (totalOrderPieces < 100) {
      return NextResponse.json(
        {
          error: `Minimum order quantity (MOQ) requirement not met. Your wholesale quotation request contains ${totalOrderPieces} pieces, but our minimum order quantity is 100 combined pieces across all styles and colours. Please add ${100 - totalOrderPieces} more piece(s) to proceed.`,
          currentTotal: totalOrderPieces,
          requiredMoq: 100,
        },
        { status: 400 }
      );
    }

    const sanitizedMessage = message ? sanitizeText(String(message)) : undefined;

    const enquiry = await dataStore.createEnquiry({
      buyerId,
      companyId,
      destinationCountry: sanitizeText(String(destinationCountry), 100),
      message: sanitizedMessage,
      preferredShippingMethod,
      items: aggregatedItems,
    });

    return NextResponse.json({ enquiry, success: true, totalPieces: totalOrderPieces }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
