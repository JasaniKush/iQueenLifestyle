/**
 * POST /api/ai/upload
 *
 * Real catalogue upload and AI extraction endpoint.
 *
 * Steps:
 *  1. Validate request (admin auth, file types, size limits).
 *  2. Save every uploaded file to public/uploads/ for persistent storage.
 *  3. Pass saved file info to AiCatalogueExtractor for real AI processing.
 *  4. Save extracted products as 'pending_review' drafts in the data store.
 *  5. Update the upload record with final status and product count.
 *
 * No dummy data, no Unsplash images, no fake responses.
 */

import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { dataStore } from '@/lib/data-store';
import { aiExtractor, UploadedFileInfo } from '@/lib/ai/extractor';
import { isSupabaseConfigured, getServiceSupabase } from '@/lib/supabase';
import { verifyRequest, safeError } from '@/lib/server-auth';
import { rateLimit } from '@/lib/rate-limit';
import { extractSafeIp, recordAdminAuditEvent } from '@/lib/admin-monitoring';

// Max file sizes
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;   // 20 MB per image
const MAX_PDF_BYTES   = 100 * 1024 * 1024;  // 100 MB per PDF
const MAX_EXCEL_BYTES = 50 * 1024 * 1024;   // 50 MB per spreadsheet
const MAX_ZIP_BYTES   = 200 * 1024 * 1024;  // 200 MB per ZIP

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/zip',
  'application/x-zip-compressed',
]);

const ALLOWED_EXTENSIONS = /\.(pdf|xlsx|xls|csv|jpg|jpeg|png|webp|zip)$/i;

export const runtime = 'nodejs'; // Required for fs, path, Buffer

export async function POST(request: Request) {
  // Ensure upload directories exist on first run
  const catalogueDir = path.join(process.cwd(), 'public', 'uploads', 'catalogues');
  const imageDir     = path.join(process.cwd(), 'public', 'uploads', 'images');
  fs.mkdirSync(catalogueDir, { recursive: true });
  fs.mkdirSync(imageDir,     { recursive: true });

  let uploadRecord: Awaited<ReturnType<typeof dataStore.createUpload>> | null = null;

  try {
    // ── 1. Auth check (session cookie — not spoofable formData adminEmail) ──
    const auth = await verifyRequest(request);
    if (!auth.isAdmin) {
      return NextResponse.json(
        { error: 'Administrator credentials required to upload catalogues.' },
        { status: 403 }
      );
    }
    const adminProfile = auth.user!;

    // ── 2. Collect & validate files ────────────────────────────────────────
    const formData = await request.formData();
    const rawFiles = formData.getAll('files') as File[];
    const notes = (formData.get('notes') as string) || '';

    if (!rawFiles || rawFiles.length === 0) {
      return NextResponse.json({ error: 'No files were uploaded.' }, { status: 400 });
    }

    const validationErrors: string[] = [];

    for (const f of rawFiles) {
      // Extension check
      if (!ALLOWED_EXTENSIONS.test(f.name)) {
        validationErrors.push(
          `"${f.name}" is not an allowed file type. Accepted: PDF, XLSX, XLS, CSV, JPG, PNG, WebP, ZIP.`
        );
        continue;
      }

      // Type check (permissive for browsers that report octet-stream)
      const effectiveType = f.type || 'application/octet-stream';
      const isKnownType = ALLOWED_TYPES.has(effectiveType) || effectiveType === 'application/octet-stream';
      if (!isKnownType) {
        validationErrors.push(`"${f.name}" has disallowed MIME type: ${effectiveType}.`);
        continue;
      }

      // Size check
      const isImage = /\.(jpg|jpeg|png|webp)$/i.test(f.name);
      const isPdf   = /\.pdf$/i.test(f.name);
      const isZip   = /\.zip$/i.test(f.name);
      const maxSize = isPdf ? MAX_PDF_BYTES : isImage ? MAX_IMAGE_BYTES : isZip ? MAX_ZIP_BYTES : MAX_EXCEL_BYTES;

      if (f.size > maxSize) {
        const mb = (maxSize / 1024 / 1024).toFixed(0);
        validationErrors.push(`"${f.name}" exceeds the ${mb} MB limit.`);
      }
    }

    if (validationErrors.length > 0) {
      return NextResponse.json(
        { error: 'File validation failed.', details: validationErrors },
        { status: 400 }
      );
    }

    // ── 3. Detect new upload vs replacement & create upload record ────────
    const firstFile = rawFiles[0];
    const previousUploads = await dataStore.getUploads().catch(() => []);
    const isReplacement =
      Boolean(formData.get('replaceUploadId')) ||
      previousUploads.some(
        (u) => u.original_filename.toLowerCase() === firstFile.name.toLowerCase()
      );
    const totalBytes = rawFiles.reduce((s, f) => s + f.size, 0);
    const fileSizeDisplay =
      totalBytes < 1024 * 1024
        ? `${(totalBytes / 1024).toFixed(1)} KB`
        : `${(totalBytes / (1024 * 1024)).toFixed(2)} MB`;
    const adminActor = auth.user!;
    const actorSessionId = auth.sessionId;
    const actorIp = extractSafeIp(request);

    uploadRecord = await dataStore.createUpload({
      admin_id: adminProfile.id,
      original_filename:
        rawFiles.length === 1
          ? firstFile.name
          : `Batch: ${rawFiles.length} files (${firstFile.name} + more)`,
      file_type: firstFile.type || 'application/octet-stream',
      file_size: totalBytes,
      storage_path: `uploads/catalogues/`,
      status: 'processing',
      total_items_detected: 0,
      notes: notes || undefined,
    });

    // ── 4. Save files to disk and build UploadedFileInfo ─────────────────
    const processedFiles: UploadedFileInfo[] = [];

    for (const f of rawFiles) {
      const isImage = /\.(jpg|jpeg|png|webp)$/i.test(f.name);
      const isPdf   = /\.pdf$/i.test(f.name);
      const bytes = await f.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Verify file signatures (magic bytes) to prevent executable masquerading
      if (isPdf) {
        const header = buffer.subarray(0, 5).toString('ascii');
        if (!header.startsWith('%PDF-')) {
          return NextResponse.json(
            { error: `File "${f.name}" is not a valid PDF document (invalid signature).` },
            { status: 400 }
          );
        }
      } else if (isImage) {
        const isValidImage =
          (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) || // JPEG
          (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) || // PNG
          (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46); // WebP/RIFF
        if (!isValidImage) {
          return NextResponse.json(
            { error: `File "${f.name}" is not a valid image format.` },
            { status: 400 }
          );
        }
      }

      // Generate a collision-safe filename
      const safeName = `${Date.now()}-${uploadRecord.id}-${f.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const subDir = isImage ? imageDir : catalogueDir;
      const diskPath = path.join(subDir, safeName);
      const publicUrl = isImage
        ? `/uploads/images/${safeName}`
        : `/uploads/catalogues/${safeName}`;

      // Write to disk
      fs.writeFileSync(diskPath, buffer);

      let storageUrl = publicUrl;
      if (isSupabaseConfigured()) {
        try {
          const client = getServiceSupabase();
          const bucket = isImage ? 'product-images' : 'catalogue-originals';
          await client.storage.from(bucket).upload(safeName, buffer, {
            contentType: f.type || (isImage ? 'image/jpeg' : 'application/pdf'),
            upsert: true,
          });
          if (isImage) {
            const { data: pubData } = client.storage.from('product-images').getPublicUrl(safeName);
            if (pubData?.publicUrl) storageUrl = pubData.publicUrl;
          }
        } catch (storageErr) {
          console.warn('[AI Upload] Supabase storage sync fallback:', storageErr);
        }
      }

      const info: UploadedFileInfo = {
        name: f.name,
        type: f.type || 'application/octet-stream',
        size: f.size,
        diskPath,
        publicUrl: storageUrl,
      };

      // For images, also keep base64 for inline Gemini Vision
      if (isImage) {
        info.base64 = buffer.toString('base64');
      }

      processedFiles.push(info);
    }

    // ── 5. AI & Data extraction — run in BACKGROUND, respond immediately ─────
    const hasVisionDependentFiles = processedFiles.some(
      (f) => !/\.(xlsx|xls|csv)$/i.test(f.name)
    );

    if (hasVisionDependentFiles && !aiExtractor.isConfigured) {
      await dataStore.updateUpload(uploadRecord.id, { status: 'failed' });
      return NextResponse.json(
        {
          error:
            'AI Vision processing is not configured for PDF/Image files. Add GEMINI_API_KEY to your .env.local file ' +
            'and restart the Next.js server. Your files have been saved to persistent storage, but ' +
            'multimodal extraction requires server-side AI credentials.',
          uploadId: uploadRecord.id,
          savedFiles: processedFiles.map((f) => ({ name: f.name, url: f.publicUrl })),
          requiresConfig: true,
        },
        { status: 503 }
      );
    }

    // Warn if the key doesn't look like a real Gemini key (should start with AIzaSy)
    const rawGeminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || '';
    if (hasVisionDependentFiles && rawGeminiKey && !rawGeminiKey.startsWith('AIzaSy')) {
      console.warn(
        `[AI Upload] ⚠️  GEMINI_API_KEY does not start with "AIzaSy" — it may not be a valid Google AI Studio key. ` +
        `Visit https://aistudio.google.com/app/apikey to get a free key.`
      );
    }

    // ── 6. IMMEDIATELY respond with "processing" status so browser doesn't hang
    // The actual AI extraction runs asynchronously in the background.
    const uploadId = uploadRecord.id;

    // Fire-and-forget background processing (non-blocking)
    setImmediate(async () => {
      try {
        console.log(`[AI Upload] Starting background AI extraction for upload ${uploadId}...`);
        await dataStore.updateUpload(uploadId, { status: 'processing' });

        const existingCatalog = await dataStore.getProducts();
        const extractedDrafts = await aiExtractor.processUpload(
          processedFiles,
          existingCatalog,
          async (msg: string, count: number) => {
            try {
              await dataStore.updateUpload(uploadId, {
                notes: msg,
                total_items_detected: count,
              });
            } catch (e) {
              console.warn('[AI Upload] Failed to update live progress:', e);
            }
          }
        );

        const createdProducts = [];

        for (const draft of extractedDrafts) {
          const existing = await dataStore.getProductBySku(draft.sku);
          if (existing) {
            draft.sku = `${draft.sku}-DUP-${Date.now().toString().slice(-4)}`;
          }

          const product = await dataStore.createProduct({
            sku: draft.sku,
            title: draft.title,
            category: draft.category,
            subcategory: draft.subcategory,
            description: draft.description,
            fabric: draft.fabric,
            pattern: draft.pattern,
            neckline: draft.neckline,
            sleeve_type: draft.sleeve_type,
            sleeve_length: draft.sleeve_length,
            garment_length: draft.garment_length,
            garment_height: draft.garment_height,
            fit_type: draft.fit_type,
            bust_measurements: draft.bust_measurements,
            waist_measurements: draft.waist_measurements,
            hip_measurements: draft.hip_measurements,
            other_measurements: draft.other_measurements,
            measurement_unit: draft.measurement_unit,
            status: 'pending_review',
            is_featured: false,
            ai_metadata: draft.ai_metadata,
            admin_notes: `Extracted from "${firstFile.name}" (Upload ID: ${uploadId})`,
            images: draft.images
              .filter((img) => img.url)
              .map((img, idx) => ({
                id: `img-${Date.now()}-${idx}`,
                product_id: '',
                image_url: img.url,
                is_primary: img.is_primary,
                display_order: idx + 1,
                page_number: img.page_number,
                alt_text: `${draft.title} — view ${idx + 1}`,
                source_upload_id: uploadId,
              })),
            variants:
              draft.colors.length > 0 || draft.sizes.length > 0
                ? (draft.colors.length > 0 ? draft.colors : ['']).flatMap((c) =>
                    (draft.sizes.length > 0 ? draft.sizes : ['']).map((s, sIdx) => ({
                      id: `var-${Date.now()}-${c}-${s}-${sIdx}`,
                      product_id: '',
                      color_name: c || 'TBC',
                      size: s || 'TBC',
                      sku_variant: `${draft.sku}-${(c || 'C').slice(0, 3).toUpperCase()}-${s || 'S'}`,
                      moq: 50,
                      in_stock: true,
                      created_at: new Date().toISOString(),
                    }))
                  )
                : [],
          });

          createdProducts.push(product);
        }

        await dataStore.updateUpload(uploadId, {
          status: 'completed',
          total_items_detected: createdProducts.length,
          storage_path: processedFiles.map((f) => f.publicUrl).join(','),
        });

        await recordAdminAuditEvent({
          admin: adminActor,
          sessionId: actorSessionId,
          activityType: isReplacement ? 'CATALOGUE_REPLACED' : 'CATALOGUE_UPLOADED',
          description: `Catalogue "${uploadRecord!.original_filename}" ${isReplacement ? 'replaced' : 'uploaded'} (${createdProducts.length} product(s) extracted).`,
          entityType: 'catalogue',
          entityId: uploadId,
          entityName: uploadRecord!.original_filename,
          newValues: {
            action: isReplacement ? 'Replacement' : 'New Upload',
            file_name: uploadRecord!.original_filename,
            items_detected: createdProducts.length,
          },
          metadata: {
            file_name: uploadRecord!.original_filename,
            file_type: firstFile.type || 'application/octet-stream',
            file_size_display: fileSizeDisplay,
            items_detected: createdProducts.length,
          },
          eventKey: `catalogue:${uploadId}`,
          ipAddress: actorIp,
          status: 'success',
        });

        if (createdProducts.length > 0) {
          await recordAdminAuditEvent({
            admin: adminActor,
            sessionId: actorSessionId,
            activityType: 'CATALOGUE_PRODUCTS_CREATED',
            description: `Extracted ${createdProducts.length} product(s) from catalogue "${uploadRecord!.original_filename}".`,
            entityType: 'product',
            entityId: createdProducts.map((p) => p.id).slice(0, 10).join(','),
            entityName: `${createdProducts.length} Extracted Products`,
            newValues: { count: createdProducts.length },
            metadata: {
              creation_method: 'Catalogue',
              products: createdProducts.map((p) => ({ id: p.id, name: p.title, sku: p.sku })),
            },
            eventKey: `catalogue-products:${uploadId}`,
            ipAddress: actorIp,
            status: 'success',
          });
        }

        console.log(`[AI Upload] ✅ Background extraction complete: ${createdProducts.length} products saved for upload ${uploadId}`);
      } catch (bgErr: any) {
        console.error(`[AI Upload] ❌ Background extraction failed for ${uploadId}:`, bgErr.message);
        // Store the error message in notes so the UI can display it
        await dataStore.updateUpload(uploadId, {
          status: 'failed',
          notes: bgErr.message || 'AI extraction failed. Check server logs for details.',
        }).catch(() => {});

        await recordAdminAuditEvent({
          admin: adminActor,
          sessionId: actorSessionId,
          activityType: 'CATALOGUE_UPLOAD_FAILED',
          description: `Catalogue upload "${uploadRecord?.original_filename || firstFile.name}" failed: ${bgErr.message}`,
          entityType: 'catalogue',
          entityId: uploadId,
          entityName: uploadRecord?.original_filename || firstFile.name,
          status: 'failed',
          ipAddress: actorIp,
          sendEmail: false,
        }).catch(() => {});
      }
    });

    // Return immediately — the UI should poll /api/ai/upload/status?id=uploadId
    return NextResponse.json({
      success: true,
      processing: true,
      uploadId,
      upload: { ...uploadRecord, status: 'processing' },
      savedFiles: processedFiles.map((f) => ({ name: f.name, url: f.publicUrl })),
      message: `Files saved. AI extraction running in background for ${processedFiles.length} file(s). Poll /api/ai/upload/status?id=${uploadId} for progress.`,
    });
  } catch (error: any) {
    console.error('[AI Upload] Processing error:', error);

    if (uploadRecord) {
      await dataStore.updateUpload(uploadRecord.id, { status: 'failed' });
    }

    return NextResponse.json(
      {
        error: error.message || 'An unexpected error occurred during catalogue processing.',
        uploadId: uploadRecord?.id,
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'id query param is required' }, { status: 400 });
    }

    const uploads = await dataStore.getUploads();
    const upload = uploads.find((u) => u.id === id);

    if (!upload) {
      return NextResponse.json({ error: 'Upload record not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      upload,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
