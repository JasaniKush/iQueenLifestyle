/**
 * POST /api/products/[id]/images
 *
 * Upload a real product image file for a specific product.
 * Saves to public/uploads/images/ and updates the product record.
 * Used by admin edit screen to add images to PDF-extracted products.
 */

import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { dataStore } from '@/lib/data-store';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { isSupabaseConfigured, getServiceSupabase } from '@/lib/supabase';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

export const runtime = 'nodejs';

// Validate magic bytes of uploaded image files
async function validateImageMagicBytes(file: File): Promise<boolean> {
  const headerBytes = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(headerBytes);
  // JPEG: FF D8 FF
  if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return true;
  // WebP: 52 49 46 46 ... 57 45 42 50
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return true;
  return false;
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const product = await dataStore.getProductById(params.id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    const isPrimary = formData.get('is_primary') === 'true';

    if (!file) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    // Validate type
    const allowed = /\.(jpg|jpeg|png|webp)$/i;
    if (!allowed.test(file.name)) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, and WebP images are accepted.' },
        { status: 400 }
      );
    }

    // Size limit: 20 MB
    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image exceeds the 20 MB size limit.' }, { status: 400 });
    }

    // Magic byte validation
    const isValidImage = await validateImageMagicBytes(file);
    if (!isValidImage) {
      return NextResponse.json(
        { error: 'File content does not match a valid image format (JPEG, PNG, or WebP).' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const safeName = `${Date.now()}-${params.id}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    let publicUrl = `/uploads/images/${safeName}`;
    let storagePath = publicUrl;
    let savedLocally = false;
    let savedToSupabase = false;
    let supabaseErrorMsg: string | null = null;

    // 1. Save locally when filesystem is writable (local dev / VPS)
    try {
      const imageDir = path.join(process.cwd(), 'public', 'uploads', 'images');
      fs.mkdirSync(imageDir, { recursive: true });
      const diskPath = path.join(imageDir, safeName);
      fs.writeFileSync(diskPath, buffer);
      savedLocally = true;
    } catch (fsErr) {
      console.warn('[Product Image Upload] Local filesystem not writable (expected on Vercel):', fsErr);
    }

    // 2. Upload to Supabase Storage when configured (required for Vercel serverless)
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const ext = path.extname(file.name).toLowerCase();
        const contentType =
          file.type ||
          (ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg');

        let { error: storageErr } = await client.storage
          .from('product-images')
          .upload(safeName, buffer, {
            contentType,
            upsert: true,
          });

        if (storageErr && /bucket/i.test(storageErr.message)) {
          await client.storage.createBucket('product-images', { public: true }).catch(() => {});
          const retryRes = await client.storage
            .from('product-images')
            .upload(safeName, buffer, { contentType, upsert: true });
          storageErr = retryRes.error;
        }

        if (!storageErr) {
          const { data: pubData } = client.storage.from('product-images').getPublicUrl(safeName);
          if (pubData?.publicUrl) {
            publicUrl = pubData.publicUrl;
            storagePath = safeName;
            savedToSupabase = true;
          }
        } else {
          supabaseErrorMsg = storageErr.message;
          console.warn('[Product Image Upload] Supabase storage error:', storageErr);
        }
      } catch (storageErr) {
        supabaseErrorMsg = storageErr instanceof Error ? storageErr.message : String(storageErr);
        console.warn('[Product Image Upload] Supabase upload failed:', storageErr);
      }
    }

    if (!savedLocally && !savedToSupabase) {
      return NextResponse.json(
        {
          error: supabaseErrorMsg
            ? `Image storage upload failed: ${supabaseErrorMsg}`
            : 'Unable to persist image: neither local disk nor Supabase Storage is writable.',
        },
        { status: 500 }
      );
    }

    // Update product images in the data store
    const currentImages = product.images || [];

    // If isPrimary, demote all existing primaries
    const updatedImages = currentImages.map((img) => ({
      ...img,
      is_primary: isPrimary ? false : img.is_primary,
    }));

    const newImage = {
      id: `img-${Date.now()}`,
      product_id: params.id,
      image_url: publicUrl,
      storage_path: storagePath,
      is_primary: isPrimary || currentImages.length === 0,
      display_order: currentImages.length + 1,
      alt_text: `${product.title} — uploaded image`,
    };

    updatedImages.push(newImage);

    await dataStore.updateProduct(params.id, { images: updatedImages });

    await recordAdminAuditEvent({
      admin: auth.user!,
      sessionId: auth.sessionId,
      activityType: 'PRODUCT_IMAGE_UPLOADED',
      description: `Uploaded photo "${file.name}" to product "${product.title}" (${product.sku}).`,
      entityType: 'product',
      entityId: product.id,
      entityName: product.title,
      newValues: { image_url: publicUrl, total_images: updatedImages.length },
      metadata: {
        email_subject_suffix: `Product Photo Uploaded — ${product.title}`,
        eyebrow: 'Product Media',
        heading: 'PRODUCT PHOTO UPLOADED',
        extra_summary: `SKU: ${product.sku} | File: ${file.name} | Total Images: ${updatedImages.length}`,
      },
      ipAddress: extractSafeIp(request),
      status: 'success',
    });

    return NextResponse.json({ success: true, image: newImage, publicUrl });
  } catch (error) {
    console.error('[Product Image Upload]', error);
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
