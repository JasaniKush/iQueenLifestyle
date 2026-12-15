import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

function sanitizeText(input: unknown, maxLen = 400): string {
  return String(input || '').replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';
    const config = await dataStore.getHeroSliderConfig({ activeOnly });
    return NextResponse.json(config);
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const slide = await dataStore.createHeroSlide({
      image_url: typeof body.image_url === 'string' ? body.image_url.trim() : '',
      mobile_image_url:
        typeof body.mobile_image_url === 'string' ? body.mobile_image_url.trim() : '',
      heading: sanitizeText(body.heading, 180),
      subtitle: sanitizeText(body.subtitle, 500),
      cta_text: sanitizeText(body.cta_text, 60),
      cta_url: typeof body.cta_url === 'string' ? body.cta_url.trim() : '',
      secondary_cta_text: sanitizeText(body.secondary_cta_text, 60),
      secondary_cta_url:
        typeof body.secondary_cta_url === 'string' ? body.secondary_cta_url.trim() : '',
      is_active: body.is_active !== false,
      display_order:
        body.display_order !== undefined && body.display_order !== ''
          ? Number(body.display_order)
          : undefined,
    });

    revalidatePath('/');

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'HERO_SLIDE_CREATED',
      description: `Added homepage hero slide "${slide.heading || slide.id}".`,
      entityType: 'hero_slide',
      entityId: slide.id,
      entityName: slide.heading || 'Hero Slide',
      newValues: {
        image_url: slide.image_url,
        is_active: slide.is_active,
        display_order: slide.display_order,
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ slide, success: true }, { status: 201 });
  } catch (error: any) {
    const msg = error?.message || safeError(error);
    const isValidation =
      typeof msg === 'string' &&
      (msg.includes('required') || msg.includes('invalid') || msg.includes('valid'));
    return NextResponse.json({ error: msg }, { status: isValidation ? 400 : 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    let settings = undefined;
    let slides = undefined;

    if (body.autoplay_interval_seconds !== undefined) {
      settings = await dataStore.updateHeroSliderSettings(
        Number(body.autoplay_interval_seconds)
      );
    }

    if (Array.isArray(body.orderedIds)) {
      slides = await dataStore.reorderHeroSlides(
        body.orderedIds.map((id: unknown) => String(id))
      );
    }

    revalidatePath('/');

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'HERO_SLIDER_UPDATED',
      description: settings
        ? `Updated hero slider autoplay interval to ${settings.autoplay_interval_seconds}s.`
        : 'Reordered homepage hero slides.',
      entityType: 'hero_slider',
      entityId: 'default',
      entityName: 'Homepage Hero Slider',
      newValues: settings ? { autoplay_interval_seconds: settings.autoplay_interval_seconds } : undefined,
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ settings, slides, success: true });
  } catch (error: any) {
    const msg = error?.message || safeError(error);
    const isValidation = typeof msg === 'string' && msg.includes('between 2 and 30');
    return NextResponse.json({ error: msg }, { status: isValidation ? 400 : 500 });
  }
}
