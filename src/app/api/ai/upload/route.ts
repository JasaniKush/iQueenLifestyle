import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { aiExtractor } from '@/lib/ai/extractor';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const notes = formData.get('notes') as string;
    const adminEmail = (formData.get('adminEmail') as string) || 'admin@iqueenlifestyle.com';

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 });
    }

    const firstFile = files[0];
    const uploadRecord = await dataStore.createUpload({
      admin_id: 'admin-user-1',
      original_filename: files.length === 1 ? firstFile.name : `${files.length} bulk fashion files`,
      file_type: firstFile.type || 'application/octet-stream',
      file_size: files.reduce((acc, f) => acc + f.size, 0),
      storage_path: `catalogues/upload_${Date.now()}_${firstFile.name}`,
      status: 'processing',
      total_items_detected: 0,
      notes: notes || 'Direct AI extraction batch',
    });

    // Prepare files for extraction
    const processedFiles: {
      name: string;
      type: string;
      size: number;
      base64?: string;
    }[] = [];

    for (const f of files) {
      let base64: string | undefined = undefined;
      if (f.type.startsWith('image/')) {
        const bytes = await f.arrayBuffer();
        base64 = Buffer.from(bytes).toString('base64');
      }
      processedFiles.push({
        name: f.name,
        type: f.type,
        size: f.size,
        base64,
      });
    }

    // Get current catalog to detect duplicates
    const currentCatalog = await dataStore.getProducts();

    // Run AI multimodal extraction
    const extractedDrafts = await aiExtractor.processUpload(processedFiles, currentCatalog);

    // Save as pending_review drafts in data store
    const createdProducts = [];
    for (const draft of extractedDrafts) {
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
        admin_notes: `Extracted from ${firstFile.name}`,
        images: draft.images.map((img, idx) => ({
          id: `img-${Date.now()}-${idx}`,
          product_id: '',
          image_url: img.url,
          is_primary: img.is_primary,
          display_order: idx + 1,
          page_number: img.page_number,
          alt_text: `${draft.title} - ${img.filename || 'Extracted look'}`,
        })),
        variants: draft.colors.flatMap((c) =>
          draft.sizes.map((s, sIdx) => ({
            id: `var-${Date.now()}-${c}-${s}`,
            product_id: '',
            color_name: c,
            size: s,
            sku_variant: `${draft.sku}-${c.slice(0, 3).toUpperCase()}-${s}`,
            moq: 50,
            in_stock: true,
            created_at: new Date().toISOString(),
          }))
        ),
      });
      createdProducts.push(product);
    }

    // Update upload record
    await dataStore.updateUpload(uploadRecord.id, {
      status: 'completed',
      total_items_detected: createdProducts.length,
    });

    return NextResponse.json({
      success: true,
      upload: uploadRecord,
      productsCount: createdProducts.length,
      products: createdProducts,
    });
  } catch (error: any) {
    console.error('AI upload error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
