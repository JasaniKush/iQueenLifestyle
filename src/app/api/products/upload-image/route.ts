/**
 * POST /api/products/upload-image — Admin only.
 *
 * Uploads a product image before or during product creation/editing,
 * validates magic bytes (JPEG, PNG, WebP), saves to disk and Supabase Storage
 * (if configured), and returns the resolved publicUrl.
 */

import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { isSupabaseConfigured, getServiceSupabase } from '@/lib/supabase';

export const runtime = 'nodejs';

async function validateImageMagicBytes(file: File): Promise<boolean> {
  const headerBytes = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(headerBytes);
  // JPEG: FF D8 FF
  if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return true;
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return true;
  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return true;
  }
  return false;
}

export async function POST(request: Request) {
  try {
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get('image') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    const allowed = /\.(jpg|jpeg|png|webp)$/i;
    if (!allowed.test(file.name)) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, and WebP images are accepted.' },
        { status: 400 }
      );
    }

    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image exceeds the 20 MB size limit.' }, { status: 400 });
    }

    const isValidImage = await validateImageMagicBytes(file);
    if (!isValidImage) {
      return NextResponse.json(
        { error: 'File content does not match a valid image format (JPEG, PNG, or WebP).' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

    let publicUrl = `/uploads/images/${safeName}`;
    let savedLocally = false;
    let savedToSupabase = false;
    let supabaseErrorMsg: string | null = null;

    // Save locally when filesystem is writable
    try {
      const imageDir = path.join(process.cwd(), 'public', 'uploads', 'images');
      fs.mkdirSync(imageDir, { recursive: true });
      fs.writeFileSync(path.join(imageDir, safeName), buffer);
      savedLocally = true;
    } catch (fsErr) {
      console.warn('[Upload Image] Local filesystem write skipped:', fsErr);
    }

    // Upload to Supabase Storage when configured (persists across serverless deploys)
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
            savedToSupabase = true;
          }
        } else {
          supabaseErrorMsg = storageErr.message;
        }
      } catch (storageErr) {
        supabaseErrorMsg = storageErr instanceof Error ? storageErr.message : String(storageErr);
        console.warn('[Upload Image] Supabase storage upload fallback:', storageErr);
      }
    }

    if (!savedLocally && !savedToSupabase) {
      return NextResponse.json(
        {
          error: supabaseErrorMsg
            ? `Image storage upload failed: ${supabaseErrorMsg}`
            : 'Unable to store image: neither local disk nor Supabase Storage is writable.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      publicUrl,
      filename: file.name,
    });
  } catch (error) {
    return NextResponse.json({ error: safeError(error) }, { status: 500 });
  }
}
