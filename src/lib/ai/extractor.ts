/**
 * iQueen Lifestyle — Real AI Catalogue Extractor
 *
 * Processes actual uploaded catalogues:
 *   - Images  → Gemini Vision (gemini-1.5-flash) for garment recognition
 *   - PDFs    → Gemini File API + multimodal prompt for page-by-page extraction
 *   - Excel   → xlsx parser for structured row extraction
 *   - ZIP     → jszip to unpack, then route each asset type
 *
 * STRICT rules:
 *   • Never invent measurements — left blank + flagged for admin review
 *   • Never substitute stock / Unsplash images for real product photos
 *   • Never hallucinate SKUs, fabrics, or specs not visible in the source
 *   • If Gemini API key is missing → surface a clear error; no silent fallback
 */

import path from 'path';
import fs from 'fs';
import { execFileSync } from 'child_process';
import { Product, ProductAiMetadata, FieldMetadata } from '@/types/database';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GoogleAIFileManager } from '@google/generative-ai/server';
import { isSupabaseConfigured, getServiceSupabase } from '@/lib/supabase';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface UploadedFileInfo {
  /** Original filename as uploaded by admin */
  name: string;
  /** MIME type */
  type: string;
  /** File size in bytes */
  size: number;
  /** Base64-encoded content (for images sent inline to Gemini Vision) */
  base64?: string;
  /** Absolute server-side disk path (for files saved to public/uploads) */
  diskPath?: string;
  /** Public URL that the Next.js static server will serve (e.g. /uploads/images/xxx.jpg) */
  publicUrl?: string;
}

export interface ExtractedProductDraft {
  sku: string;
  title: string;
  category: string;
  subcategory?: string;
  description: string;
  fabric: string;
  pattern?: string;
  neckline?: string;
  sleeve_type?: string;
  sleeve_length?: string;
  garment_length?: string;
  garment_height?: string;
  fit_type?: string;
  bust_measurements?: string;
  waist_measurements?: string;
  hip_measurements?: string;
  other_measurements?: string;
  measurement_unit: 'cm' | 'inch';
  images: {
    url: string;
    is_primary: boolean;
    page_number?: number;
    filename?: string;
  }[];
  colors: string[];
  sizes: string[];
  ai_metadata: ProductAiMetadata;
  /** Extraction source for transparency */
  extraction_source: 'image_vision' | 'pdf_vision' | 'excel_text' | 'zip_asset';
}

// ─────────────────────────────────────────────────────────────────────────────
// Gemini prompt constants
// ─────────────────────────────────────────────────────────────────────────────

const GARMENT_VISION_PROMPT = `
You are an expert fashion buyer and technical merchandiser for an international garment manufacturer.
Analyze this apparel product photograph or catalogue page carefully.

STRICT RULES:
1. Extract ALL visible information: Design Code / Style Number / Item Code / SKU, Garment Title, Fabric, Price, Sizes, and the SPECIFIC Color shown in this photo.
2. If this design has a specific Design Number / Style Code (e.g. "NP-T 1103", "ST-51", "Dhunki 9411", "9012"), put it in "design_code" and "sku".
3. For "color_name", identify the PRIMARY color shown for the garment in this specific image (e.g. "Lavender", "Navy Blue", "Black", "Rust", "Olive", "Maroon").
4. If other available colorways or a total color count are mentioned (e.g. "3 Colours", "Set of 4 colours"), list them in "available_colors".
5. NEVER invent measurements. Leave bust/waist/hip empty if not written in text.
6. Return ONLY valid JSON — no markdown, no explanation text.

Return this exact JSON structure:
{
  "design_code": "<visible style number or code, e.g. 'NP-T 1103', 'ST-51', or ''>",
  "sku": "<visible SKU or style code, or ''>",
  "title": "<garment title, e.g. 'Floral Print Puff Sleeve Wrap Top' or 'Knitting Pants'>",
  "category": "<one of: Dresses | Co-ord Sets | Tops & Blouses | Jumpsuits | Outerwear | Skirts & Trousers>",
  "subcategory": "<e.g. 'Crop Top', 'Wide Leg Trouser', 'Midi Dress', or ''>",
  "description": "<concise wholesale description>",
  "fabric": "<fabric composition from text or visible texture, e.g. 'Knitting', 'Rib Cotton', '100% Cotton'>",
  "pattern": "<Solid | Floral | Striped | Printed | Checked | or ''>",
  "neckline": "<V-Neck | Round Neck | Square Neck | Collar | or ''>",
  "sleeve_type": "<Puff Sleeve | Short Sleeve | Sleeveless | Long Sleeve | or ''>",
  "sleeve_length": "<Sleeveless | Short | 3/4 | Full Length | or ''>",
  "garment_length": "<Crop | Standard | Knee | Midi | Maxi | or ''>",
  "fit_type": "<Regular | Slim | Comfort | or ''>",
  "color_name": "<the single specific color shown in this image, e.g. 'Lavender' or 'Black'>",
  "available_colors": ["<color1>", "<color2>"],
  "sizes": ["<size1>", "<size2>"],
  "price": "<price if visible, e.g. '239' or ''>",
  "bust_measurements": "",
  "waist_measurements": "",
  "hip_measurements": ""
}
`.trim();

const PDF_PAGE_EXTRACTION_PROMPT = `
You are analyzing a page from a wholesale fashion catalogue PDF.
Extract ALL distinct garment products visible on this page.

STRICT RULES:
1. Extract only information explicitly present in the page (text or visible in photos).
2. Do NOT invent specifications, measurements, or SKUs.
3. If measurements appear in the page text, include them exactly.
4. If a SKU/product code appears in the page text, include it.
5. Return ONLY valid JSON — no markdown, no code blocks.

Return this JSON structure:
{
  "products": [
    {
      "title": "<garment name from text, or visual description>",
      "sku": "<product code from page text, or '' if not found>",
      "category": "<Dresses | Co-ord Sets | Tops & Blouses | Jumpsuits | Outerwear | Skirts & Trousers>",
      "subcategory": "<specific sub-type or ''>",
      "description": "<from page text or brief visual description>",
      "fabric": "<from page text or '' if not stated>",
      "pattern": "<from page text/image or ''>",
      "neckline": "<from text/image or ''>",
      "sleeve_type": "<from text/image or ''>",
      "sleeve_length": "<from text/image or ''>",
      "garment_length": "<from text/image or ''>",
      "fit_type": "<from text/image or ''>",
      "bust_measurements": "<exact text from page if present, else ''>",
      "waist_measurements": "<exact text from page if present, else ''>",
      "hip_measurements": "<exact text from page if present, else ''>",
      "colors": ["<from text/swatches>"],
      "sizes": ["<from text/size chart>"],
      "page_number": <page number integer>
    }
  ]
}
`.trim();

// ─────────────────────────────────────────────────────────────────────────────
// Main extractor class
// ─────────────────────────────────────────────────────────────────────────────

export class AiCatalogueExtractor {
  private apiKeys: string[] = [];
  private currentKeyIndex = 0;
  private currentModelIndex = 0;
  private readonly candidateModels = [
    'gemini-1.5-flash-latest',
    'gemini-1.5-flash-8b',
    'gemini-2.0-flash-lite',
    'gemini-1.5-flash',
  ];

  constructor() {
    const rawKeys = [
      process.env.GOOGLE_AI_API_KEY,
      process.env.GEMINI_API_KEY,
    ].filter(Boolean) as string[];
    this.apiKeys = Array.from(new Set(rawKeys.map((k) => k.trim())));
  }

  /** Whether real AI processing is available */
  get isConfigured(): boolean {
    return this.apiKeys.length > 0;
  }

  private getGenerativeModel(modelName?: string) {
    if (this.apiKeys.length === 0) {
      throw new Error('Gemini API not configured');
    }
    const key = this.apiKeys[this.currentKeyIndex % this.apiKeys.length];
    const genAI = new GoogleGenerativeAI(key);
    const model = modelName || this.candidateModels[this.currentModelIndex % this.candidateModels.length];
    return genAI.getGenerativeModel({ model });
  }

  private getFileManager() {
    if (this.apiKeys.length === 0) {
      throw new Error('Gemini API not configured');
    }
    const key = this.apiKeys[this.currentKeyIndex % this.apiKeys.length];
    return new GoogleAIFileManager(key);
  }

  private switchNextKeyOrModel() {
    if (this.apiKeys.length > 1) {
      this.currentKeyIndex = (this.currentKeyIndex + 1) % this.apiKeys.length;
      console.log(`[Gemini Pool] Switched to API Key #${this.currentKeyIndex + 1}`);
    } else {
      this.currentModelIndex = (this.currentModelIndex + 1) % this.candidateModels.length;
      console.log(`[Gemini Pool] Switched to model: ${this.candidateModels[this.currentModelIndex]}`);
    }
  }

  // ─── Public entrypoint ────────────────────────────────────────────────────

  async processUpload(
    files: UploadedFileInfo[],
    existingCatalog: Product[] = [],
    onProgress?: (statusText: string, itemsDetected: number) => Promise<void> | void
  ): Promise<ExtractedProductDraft[]> {
    const drafts: ExtractedProductDraft[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isPdf =
        file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
      const isExcel =
        file.name.toLowerCase().endsWith('.xlsx') ||
        file.name.toLowerCase().endsWith('.xls') ||
        file.name.toLowerCase().endsWith('.csv');
      const isImage =
        file.type.startsWith('image/') ||
        /\.(jpg|jpeg|png|webp)$/i.test(file.name);
      const isZip =
        file.type.includes('zip') || file.name.toLowerCase().endsWith('.zip');

      if (isExcel) {
        // Direct spreadsheet extraction via XLSX parser (no external vision AI required for text rows)
        const excelDrafts = await this.extractFromExcel(file, existingCatalog, i);
        drafts.push(...excelDrafts);
      } else {
        // PDF, Image, and ZIP extraction require multimodal AI
        if (!this.isConfigured) {
          throw new Error(
            'AI vision/multimodal processing requires a Gemini API key. ' +
              'Set GEMINI_API_KEY in your .env.local file and restart the server. ' +
              'No dummy or simulated products will be created.'
          );
        }

        if (isPdf) {
          const pdfDrafts = await this.extractFromPdf(file, existingCatalog, i, onProgress);
          drafts.push(...pdfDrafts);
        } else if (isImage) {
          const imgDraft = await this.extractFromImage(file, existingCatalog, i);
          drafts.push(imgDraft);
        } else if (isZip) {
          const zipDrafts = await this.extractFromZip(file, existingCatalog);
          drafts.push(...zipDrafts);
        }
      }
    }

    return drafts;
  }

  // ─── Image extraction ─────────────────────────────────────────────────────

  private async extractFromImage(
    file: UploadedFileInfo,
    existingCatalog: Product[],
    index: number
  ): Promise<ExtractedProductDraft> {
    if (!this.isConfigured || !file.base64) {
      throw new Error(
        `Cannot extract from image "${file.name}": Gemini API not configured or image data missing.`
      );
    }

    // Determine MIME type
    const mimeType = (
      file.type.startsWith('image/') ? file.type : 'image/jpeg'
    ) as 'image/jpeg' | 'image/png' | 'image/webp';

    const text = await this.callWithRetry(async (model) => {
      const result = await model.generateContent([
        GARMENT_VISION_PROMPT,
        {
          inlineData: {
            data: file.base64!.replace(/^data:image\/\w+;base64,/, ''),
            mimeType,
          },
        },
      ]);
      return result.response.text().trim();
    });

    const parsed = this.safeParseJson(text);

    if (!parsed) {
      throw new Error(
        `AI returned unparseable response for image "${file.name}". Raw: ${text.slice(0, 200)}`
      );
    }

    // The uploaded image is the product image — use the real public URL
    const imageUrl = file.publicUrl || '';
    if (!imageUrl) {
      throw new Error(
        `Image "${file.name}" has no public URL — file was not saved to disk correctly.`
      );
    }

    return this.buildDraftFromParsed(
      parsed,
      [{ url: imageUrl, is_primary: true, filename: file.name }],
      existingCatalog,
      index,
      'image_vision'
    );
  }

  private async callWithRetry<T>(fn: (model: any) => Promise<T>, maxRetries = 5): Promise<T> {
    let attempt = 0;
    while (true) {
      try {
        const model = this.getGenerativeModel();
        return await fn(model);
      } catch (err: any) {
        attempt++;
        const errMsg = String(err?.message || '');
        const errStatus = err?.status ?? err?.statusCode ?? 0;

        // Auth / invalid key — no point retrying
        const isAuthError =
          errStatus === 400 ||
          errStatus === 401 ||
          errStatus === 403 ||
          errMsg.includes('API_KEY_INVALID') ||
          errMsg.includes('API key not valid') ||
          errMsg.includes('INVALID_API_KEY') ||
          errMsg.includes('credentials') ||
          errMsg.toLowerCase().includes('invalid api key');

        if (isAuthError) {
          throw new Error(
            `Gemini API key is invalid or not authorised. ` +
            `Please replace GEMINI_API_KEY in your .env.local with a real key from ` +
            `https://aistudio.google.com/app/apikey (starts with "AIzaSy...") and restart the server. ` +
            `Original error: ${errMsg}`
          );
        }

        const isDailyQuotaExceeded =
          errMsg.includes('limit exceeded') ||
          errMsg.includes('requests per day limit') ||
          errMsg.includes('Daily limit exceeded') ||
          errMsg.includes('QuotaFailure');

        if (isDailyQuotaExceeded) {
          console.warn(`[Gemini Quota] Daily quota hit. Switching to next key/model in pool...`);
          this.switchNextKeyOrModel();
          if (attempt <= (this.candidateModels.length + this.apiKeys.length) * 2) {
            await new Promise((r) => setTimeout(r, 1000));
            continue;
          }
        }

        const isRateLimit =
          errStatus === 429 ||
          errMsg.includes('429') ||
          errMsg.includes('Too Many Requests');

        if (attempt <= maxRetries && isRateLimit) {
          const waitSec = 5 + attempt * 2;
          console.warn(`[Gemini RateLimit] 429 encountered. Waiting ${waitSec}s before retry (attempt ${attempt}/${maxRetries})...`);
          await new Promise((r) => setTimeout(r, waitSec * 1000));
          continue;
        }
        throw err;
      }
    }
  }

  // ─── PDF extraction with Direct Embedded Image Extraction ───────────────

  private async extractFromPdf(
    file: UploadedFileInfo,
    existingCatalog: Product[],
    batchIndex: number,
    onProgress?: (statusText: string, itemsDetected: number) => Promise<void> | void
  ): Promise<ExtractedProductDraft[]> {
    if (!this.isConfigured) {
      throw new Error('Gemini API not configured — cannot process PDF.');
    }
    if (!file.diskPath || !fs.existsSync(file.diskPath)) {
      throw new Error(
        `PDF file "${file.name}" was not saved to disk correctly. diskPath: ${file.diskPath}`
      );
    }

    const outputImageDir = path.join(process.cwd(), 'public', 'uploads', 'images');
    fs.mkdirSync(outputImageDir, { recursive: true });

    // Step 1: Run Python pypdf extractor script to unpack real embedded photos from ALL pages of the PDF
    const scriptPath = path.join(process.cwd(), 'src', 'lib', 'pdf', 'extract_images.py');
    let extractionJson: {
      total_pages: number;
      processed_pages: number;
      pages: {
        page_number: number;
        text: string;
        images: { filename: string; disk_path: string; size: number }[];
      }[];
    } | null = null;

    try {
      // Pass 0 or None to process all pages of the document
      const pyOutput = execFileSync('python', [scriptPath, file.diskPath, outputImageDir, '0'], {
        encoding: 'utf-8',
        maxBuffer: 100 * 1024 * 1024,
      });
      extractionJson = JSON.parse(pyOutput.trim());
    } catch (pyErr) {
      console.warn('[PDF Extractor] Local python extraction failed or python missing, fallback to document vision:', pyErr);
    }

    // Step 2: Analyze extracted photos in SMART BATCHES of 5 images per Gemini call
    if (extractionJson && extractionJson.pages && extractionJson.pages.length > 0) {
      // Flatten all images from all pages into one list
      const allImages: { page_number: number; filename: string; disk_path: string; size: number }[] = [];
      for (const page of extractionJson.pages) {
        for (const img of page.images) {
          allImages.push({ page_number: page.page_number, ...img });
        }
      }

      console.log(`[PDF Extractor] Total ${allImages.length} images extracted from ${extractionJson.total_pages} pages.`);

      const productMap = new Map<string, ExtractedProductDraft>();
      let fallbackCounter = 0;
      const BATCH_SIZE = 5;

      for (let batchStart = 0; batchStart < allImages.length; batchStart += BATCH_SIZE) {
        const batch = allImages.slice(batchStart, batchStart + BATCH_SIZE);
        const batchNum = Math.floor(batchStart / BATCH_SIZE) + 1;
        const totalBatches = Math.ceil(allImages.length / BATCH_SIZE);
        console.log(`[PDF Extractor] Processing Batch ${batchNum}/${totalBatches} (${batch.length} images)...`);

        const promptParts: any[] = [
          `You are an expert wholesale fashion catalogue analyzer. Analyze these ${batch.length} garment images.
For EACH image, extract:
- image_index (1 to ${batch.length})
- style_group_id (A short identifier to group photos showing the SAME garment design in different colors or views, e.g. "NP-T 1100" or "ST-50". Images that show the exact same style in different colors MUST share the exact same style_group_id so they group into one product with color options)
- design_code (the specific style number, SKU, or D.NO printed on this image, e.g. "NP-T 1101")
- title (clean garment name, e.g. "Floral Print V-Neck Crop Top" or "Knitting Pants")
- category (e.g. "Tops & Blouses", "Bottoms", "Dresses", "Co-ord Sets", "Outerwear")
- fabric (e.g. "Knitting", "Cotton", "Rayon", "Silk", "Linen")
- price (wholesale price printed, e.g. "Rs.239" or "239")
- sizes (e.g. "S, M, L, XL" or "Free Size")
- color_name (the specific color shown in this image, e.g. "Black", "Navy Blue", "Lavender", "Orange")
- available_colors (list of any other color names printed in text for this style)

Return ONLY a valid JSON array of ${batch.length} objects with these exact keys:
[
  {
    "image_index": 1,
    "style_group_id": "...",
    "design_code": "...",
    "title": "...",
    "category": "...",
    "fabric": "...",
    "price": "...",
    "sizes": "...",
    "color_name": "...",
    "available_colors": ["..."]
  }
]`
        ];

        for (let i = 0; i < batch.length; i++) {
          const img = batch[i];
          const imgBuffer = fs.readFileSync(img.disk_path);
          const base64 = imgBuffer.toString('base64');
          const ext = path.extname(img.filename).toLowerCase();
          const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
          promptParts.push({ text: `Image ${i + 1} (Page ${img.page_number}):` });
          promptParts.push({ inlineData: { data: base64, mimeType } });
        }

        let parsedItems: any[] = [];
        try {
          const rawText = await this.callWithRetry(async (model) => {
            const res = await model.generateContent(promptParts);
            return res.response.text().trim();
          });

          const jsonMatch = rawText.match(/\[\s*\{[\s\S]*\}\s*\]/);
          if (jsonMatch) {
            parsedItems = JSON.parse(jsonMatch[0]);
          } else {
            const single = this.safeParseJson(rawText);
            if (Array.isArray(single)) parsedItems = single;
            else if (single) parsedItems = [single];
          }
        } catch (err: any) {
          console.error(`[PDF Extractor] Batch ${batchNum} error:`, err.message);
        }

        // Map parsed results to batch images
        for (let i = 0; i < batch.length; i++) {
          const img = batch[i];
          const parsed = parsedItems.find((p: any) => p.image_index === (i + 1)) || parsedItems[i] || {};
          const publicUrl = `/uploads/images/${img.filename}`;
          const imgBuffer = fs.readFileSync(img.disk_path);
          const ext = path.extname(img.filename).toLowerCase();
          const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';

          let resolvedUrl = publicUrl;
          if (isSupabaseConfigured()) {
            try {
              const client = getServiceSupabase();
              const { error: storageErr } = await client.storage
                .from('product-images')
                .upload(img.filename, imgBuffer, { contentType: mimeType, upsert: true });
              if (!storageErr) {
                const { data: pubData } = client.storage.from('product-images').getPublicUrl(img.filename);
                if (pubData?.publicUrl) resolvedUrl = pubData.publicUrl;
              }
            } catch {}
          }

          const detectedStyleGroup = (parsed.style_group_id || '').trim();
          const detectedDesignCode = (parsed.design_code || parsed.sku || `ITEM-${batchStart + i + 1}`).trim();
          const detectedColor = (parsed.color_name || '').trim();

          // Group by style_group_id if available, otherwise by design code, otherwise unique
          let groupKey = '';
          if (detectedStyleGroup) {
            groupKey = `STYLE_${detectedStyleGroup.toUpperCase().replace(/[^A-Z0-9]/g, '')}`;
          } else if (detectedDesignCode) {
            const cleanKey = detectedDesignCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
            groupKey = cleanKey ? `CODE_${cleanKey}` : `FALLBACK_${fallbackCounter++}`;
          } else {
            groupKey = `FALLBACK_${fallbackCounter++}`;
          }

          if (productMap.has(groupKey)) {
            const existingDraft = productMap.get(groupKey)!;
            const alreadyHasImg = existingDraft.images.some(im => im.filename === img.filename || im.url === resolvedUrl);
            if (!alreadyHasImg) {
              existingDraft.images.push({
                url: resolvedUrl,
                is_primary: false,
                filename: img.filename,
                page_number: img.page_number,
              });
            }
            if (detectedColor && !existingDraft.colors.some(c => c.toLowerCase() === detectedColor.toLowerCase())) {
              existingDraft.colors.push(detectedColor);
            }
            if (Array.isArray(parsed.available_colors)) {
              for (const c of parsed.available_colors) {
                const cTrim = String(c).trim();
                if (cTrim && !existingDraft.colors.some(ec => ec.toLowerCase() === cTrim.toLowerCase())) {
                  existingDraft.colors.push(cTrim);
                }
              }
            }
          } else {
            const draft = this.buildDraftFromParsed(
              parsed,
              [{ url: resolvedUrl, is_primary: true, filename: img.filename, page_number: img.page_number }],
              existingCatalog,
              batchIndex * 100 + productMap.size,
              'pdf_vision'
            );
            if (detectedDesignCode) draft.sku = detectedDesignCode;
            if (detectedColor && !draft.colors.some(c => c.toLowerCase() === detectedColor.toLowerCase())) {
              draft.colors.push(detectedColor);
            }
            if (Array.isArray(parsed.available_colors)) {
              for (const c of parsed.available_colors) {
                const cTrim = String(c).trim();
                if (cTrim && !draft.colors.some(ec => ec.toLowerCase() === cTrim.toLowerCase())) {
                  draft.colors.push(cTrim);
                }
              }
            }
            (draft.ai_metadata as any).page_number = img.page_number;
            productMap.set(groupKey, draft);
          }
        }

        // Live progress notification
        if (onProgress) {
          const processedCount = Math.min(batchStart + batch.length, allImages.length);
          const progressMsg = `Analyzed ${processedCount} of ${allImages.length} catalogue photos (${productMap.size} unique styles identified with color variants)...`;
          await onProgress(progressMsg, productMap.size);
        }

        // Delay 4.2 seconds between batches to strictly honor 15 RPM limit
        if (batchStart + BATCH_SIZE < allImages.length) {
          await new Promise((r) => setTimeout(r, 4200));
        }
      }

      const drafts = Array.from(productMap.values());
      if (drafts.length > 0) {
        return drafts;
      }
    }

    // Step 3: Fallback if no individual images were in the PDF (e.g. vector-only PDF)
    const fileManager = this.getFileManager();
    let uploadedFile;
    try {
      const uploadResponse = await fileManager.uploadFile(file.diskPath, {
        mimeType: 'application/pdf',
        displayName: file.name,
      });
      uploadedFile = uploadResponse.file;
    } catch (err: any) {
      throw new Error(
        `Failed to upload PDF "${file.name}" to Gemini File API: ${err.message}`
      );
    }

    let attempts = 0;
    while (uploadedFile.state === 'PROCESSING' && attempts < 20) {
      await new Promise((r) => setTimeout(r, 3000));
      const info = await fileManager.getFile(uploadedFile.name);
      uploadedFile = info;
      attempts++;
    }

    if (uploadedFile.state !== 'ACTIVE') {
      throw new Error(
        `Gemini File API processing failed for "${file.name}". State: ${uploadedFile.state}`
      );
    }

    const text = await this.callWithRetry(async (model) => {
      const result = await model.generateContent([
        PDF_PAGE_EXTRACTION_PROMPT,
        {
          fileData: {
            mimeType: 'application/pdf',
            fileUri: uploadedFile.uri,
          },
        },
      ]);
      return result.response.text().trim();
    });

    try {
      await fileManager.deleteFile(uploadedFile.name);
    } catch {}

    const parsed = this.safeParseJson(text);

    if (!parsed || !Array.isArray(parsed.products)) {
      throw new Error(
        `AI returned unparseable product list for PDF "${file.name}". Raw: ${text.slice(0, 300)}`
      );
    }

    const pdfPublicUrl = file.publicUrl || '';
    const fallbackDrafts: ExtractedProductDraft[] = [];

    for (let i = 0; i < parsed.products.length; i++) {
      const p = parsed.products[i];
      const draft = this.buildDraftFromParsed(
        p,
        [
          {
            url: '',
            is_primary: true,
            filename: file.name,
            page_number: p.page_number,
          },
        ],
        existingCatalog,
        batchIndex * 100 + i,
        'pdf_vision'
      );
      if (p.sku && p.sku.trim()) {
        draft.sku = p.sku.trim();
      }
      (draft.ai_metadata as any).source_catalogue_url = pdfPublicUrl;
      fallbackDrafts.push(draft);
    }

    return fallbackDrafts;
  }

  // ─── Excel extraction ─────────────────────────────────────────────────────

  private async extractFromExcel(
    file: UploadedFileInfo,
    existingCatalog: Product[],
    batchIndex: number
  ): Promise<ExtractedProductDraft[]> {
    if (!file.diskPath || !fs.existsSync(file.diskPath)) {
      throw new Error(
        `Excel file "${file.name}" was not saved to disk correctly.`
      );
    }

    // Dynamic import to avoid bundling xlsx in client code
    const XLSX = await import('xlsx');
    const fileBuffer = fs.readFileSync(file.diskPath);
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    // Convert to array-of-objects using first row as headers
    const rows: Record<string, any>[] = XLSX.utils.sheet_to_json(sheet, {
      defval: '',
    });

    if (rows.length === 0) {
      throw new Error(
        `Excel file "${file.name}" contains no data rows in sheet "${sheetName}".`
      );
    }

    const drafts: ExtractedProductDraft[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      // Flexible header matching (case-insensitive, trims whitespace)
      const get = (...keys: string[]): string => {
        for (const k of keys) {
          for (const rk of Object.keys(row)) {
            if (rk.trim().toLowerCase() === k.toLowerCase()) {
              const v = String(row[rk] ?? '').trim();
              if (v) return v;
            }
          }
        }
        return '';
      };

      const title = get('title', 'name', 'product name', 'product_name', 'garment');
      const sku = get('sku', 'product code', 'product_code', 'code', 'style', 'style no', 'item no');
      const category = get('category', 'type', 'garment type');
      const description = get('description', 'desc', 'details', 'notes');
      const fabric = get('fabric', 'material', 'composition', 'fabric composition');
      const colors = get('colors', 'colour', 'color', 'colours', 'available colors')
        .split(/[,;|]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const sizes = get('sizes', 'size', 'size range', 'available sizes')
        .split(/[,;|]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const bust = get('bust', 'bust measurement', 'chest');
      const waist = get('waist', 'waist measurement');
      const hip = get('hip', 'hip measurement', 'hips');
      const imageUrl = get('image', 'image url', 'image_url', 'photo', 'photo url', 'picture');

      if (!title && !sku) {
        // Skip entirely empty rows
        continue;
      }

      const skuFinal = sku || `IQL-XLS-${Date.now().toString().slice(-4)}-${i + 1}`;
      const warnings: string[] = [];
      const fields: Record<string, FieldMetadata> = {};

      // Build field metadata with provenance
      const makeField = (value: string, source: 'direct_extraction' | 'missing'): FieldMetadata => ({
        value,
        confidence: source === 'direct_extraction' ? 0.95 : 0.0,
        source,
        is_verified: false,
      });

      fields.title = makeField(title || skuFinal, title ? 'direct_extraction' : 'missing');
      fields.fabric = makeField(fabric, fabric ? 'direct_extraction' : 'missing');
      if (!fabric) warnings.push('Fabric composition missing from spreadsheet row. Enter before publishing.');

      fields.bust_measurements = makeField(bust, bust ? 'direct_extraction' : 'missing');
      fields.waist_measurements = makeField(waist, waist ? 'direct_extraction' : 'missing');
      fields.hip_measurements = makeField(hip, hip ? 'direct_extraction' : 'missing');
      if (!bust || !waist || !hip) {
        warnings.push('One or more measurements (Bust/Waist/Hip) missing from spreadsheet. Enter before publishing.');
      }

      // Validate image URL — only use if it's a real URL, not a placeholder
      const isValidImageUrl =
        imageUrl &&
        (imageUrl.startsWith('http://') || imageUrl.startsWith('https://') || imageUrl.startsWith('/'));
      const finalImageUrl = isValidImageUrl ? imageUrl : '';
      if (!finalImageUrl) {
        warnings.push(
          'No product image URL in spreadsheet. Upload a garment photograph via the product edit screen.'
        );
      }

      const duplicateMatches = this.findDuplicates(title || skuFinal, skuFinal, existingCatalog);
      if (duplicateMatches.length > 0) {
        warnings.push(
          `Potential duplicate: "${duplicateMatches[0].title}" (SKU: ${duplicateMatches[0].sku})`
        );
      }

      const normalizedCategory = this.normalizeCategory(category);

      drafts.push({
        sku: skuFinal,
        title: title || `Imported Item — ${skuFinal}`,
        category: normalizedCategory,
        subcategory: get('subcategory', 'sub category', 'sub-category'),
        description:
          description ||
          `Wholesale ${normalizedCategory.toLowerCase()} imported from line sheet "${file.name}".`,
        fabric,
        pattern: get('pattern', 'print'),
        neckline: get('neckline', 'neck'),
        sleeve_type: get('sleeve', 'sleeve type', 'sleeve_type'),
        sleeve_length: get('sleeve length', 'sleeve_length'),
        garment_length: get('length', 'garment length', 'garment_length'),
        fit_type: get('fit', 'fit type', 'fit_type'),
        bust_measurements: bust,
        waist_measurements: waist,
        hip_measurements: hip,
        measurement_unit: 'cm',
        images: [
          {
            url: finalImageUrl,
            is_primary: true,
            filename: file.name,
          },
        ],
        colors: colors.length > 0 ? colors : [],
        sizes: sizes.length > 0 ? sizes : [],
        extraction_source: 'excel_text',
        ai_metadata: {
          overall_confidence: 0.95,
          fields,
          warnings,
          suggested_sku: skuFinal,
          duplicate_matches: duplicateMatches,
        },
      });
    }

    return drafts;
  }

  // ─── ZIP extraction ───────────────────────────────────────────────────────

  private async extractFromZip(
    file: UploadedFileInfo,
    existingCatalog: Product[]
  ): Promise<ExtractedProductDraft[]> {
    if (!file.diskPath || !fs.existsSync(file.diskPath)) {
      throw new Error(`ZIP file "${file.name}" was not saved to disk correctly.`);
    }

    const JSZip = (await import('jszip')).default;
    const zipData = fs.readFileSync(file.diskPath);
    const zip = await JSZip.loadAsync(zipData);

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'images');
    const drafts: ExtractedProductDraft[] = [];

    let index = 0;
    for (const [filename, zipEntry] of Object.entries(zip.files)) {
      if (zipEntry.dir) continue;
      const isImage = /\.(jpg|jpeg|png|webp)$/i.test(filename);
      if (!isImage) continue;

      // Extract image bytes from ZIP
      const imageBuffer = await zipEntry.async('nodebuffer');
      const basename = path.basename(filename);
      const safeName = `${Date.now()}-${index}-${basename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const diskPath = path.join(uploadDir, safeName);
      fs.writeFileSync(diskPath, imageBuffer);
      const publicUrl = `/uploads/images/${safeName}`;

      // Run Gemini Vision on each extracted image
      const base64 = imageBuffer.toString('base64');
      const ext = path.extname(basename).toLowerCase();
      const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';

      const imageFile: UploadedFileInfo = {
        name: basename,
        type: mimeType,
        size: imageBuffer.length,
        base64,
        diskPath,
        publicUrl,
      };

      const draft = await this.extractFromImage(imageFile, existingCatalog, index);
      drafts.push(draft);
      index++;
    }

    if (drafts.length === 0) {
      throw new Error(
        `ZIP file "${file.name}" contained no recognizable image files (JPG, PNG, WebP).`
      );
    }

    return drafts;
  }

  // ─── Shared builder ───────────────────────────────────────────────────────

  private buildDraftFromParsed(
    parsed: Record<string, any>,
    images: ExtractedProductDraft['images'],
    existingCatalog: Product[],
    index: number,
    source: ExtractedProductDraft['extraction_source']
  ): ExtractedProductDraft {
    const timestamp = Date.now().toString().slice(-5);
    const prefix = source === 'image_vision' ? 'IMG' : source === 'pdf_vision' ? 'PDF' : 'XLS';
    const sku = `IQL-${prefix}-${timestamp}-${(index + 1).toString().padStart(2, '0')}`;

    const warnings: string[] = [];
    const fields: Record<string, FieldMetadata> = {};

    const makeVisionField = (value: any, fieldName: string, mandatory = false): FieldMetadata => {
      const v = typeof value === 'string' ? value.trim() : '';
      const field: FieldMetadata = {
        value: v,
        confidence: v ? 0.82 : 0.0,
        source: v ? 'vision_detected' : 'missing',
        is_verified: false,
      };
      if (!v && mandatory) {
        warnings.push(
          `"${fieldName}" not detected. Please verify and enter before publishing.`
        );
      }
      return field;
    };

    fields.title = makeVisionField(parsed.title, 'Product Title', true);
    fields.fabric = makeVisionField(parsed.fabric, 'Fabric Composition', true);
    fields.neckline = makeVisionField(parsed.neckline, 'Neckline');
    fields.sleeve_type = makeVisionField(parsed.sleeve_type, 'Sleeve Type');
    fields.garment_length = makeVisionField(parsed.garment_length, 'Garment Length');
    fields.fit_type = makeVisionField(parsed.fit_type, 'Fit Type');

    // Measurements — NEVER invent them
    const bust = typeof parsed.bust_measurements === 'string' ? parsed.bust_measurements.trim() : '';
    const waist = typeof parsed.waist_measurements === 'string' ? parsed.waist_measurements.trim() : '';
    const hip = typeof parsed.hip_measurements === 'string' ? parsed.hip_measurements.trim() : '';

    fields.bust_measurements = {
      value: bust,
      confidence: bust ? 0.75 : 0.0,
      source: bust ? 'direct_extraction' : 'missing',
      is_verified: false,
    };
    fields.waist_measurements = {
      value: waist,
      confidence: waist ? 0.75 : 0.0,
      source: waist ? 'direct_extraction' : 'missing',
      is_verified: false,
    };
    fields.hip_measurements = {
      value: hip,
      confidence: hip ? 0.75 : 0.0,
      source: hip ? 'direct_extraction' : 'missing',
      is_verified: false,
    };

    if (!bust || !waist || !hip) {
      warnings.push(
        'Garment measurements (Bust, Waist, Hip) are missing or not visible. ' +
          'Enter exact size chart values before publishing.'
      );
    }

    const colors = Array.isArray(parsed.colors)
      ? parsed.colors.map((c: any) => String(c).trim()).filter(Boolean)
      : [];
    const sizes = Array.isArray(parsed.sizes)
      ? parsed.sizes.map((s: any) => String(s).trim()).filter(Boolean)
      : [];

    const title = (parsed.title || '').trim() || `Extracted Garment — ${sku}`;
    const category = this.normalizeCategory(parsed.category || '');

    const duplicates = this.findDuplicates(title, sku, existingCatalog);
    if (duplicates.length > 0) {
      warnings.push(
        `Potential duplicate: "${duplicates[0].title}" (SKU: ${duplicates[0].sku}, similarity: ${Math.round(duplicates[0].similarity_score * 100)}%)`
      );
    }

    return {
      sku,
      title,
      category,
      subcategory: (parsed.subcategory || '').trim() || undefined,
      description:
        (parsed.description || '').trim() ||
        `${category} extracted from catalogue upload. Verify specifications before publishing.`,
      fabric: (parsed.fabric || '').trim(),
      pattern: (parsed.pattern || '').trim() || undefined,
      neckline: (parsed.neckline || '').trim() || undefined,
      sleeve_type: (parsed.sleeve_type || '').trim() || undefined,
      sleeve_length: (parsed.sleeve_length || '').trim() || undefined,
      garment_length: (parsed.garment_length || '').trim() || undefined,
      garment_height: undefined,
      fit_type: (parsed.fit_type || '').trim() || undefined,
      bust_measurements: bust || undefined,
      waist_measurements: waist || undefined,
      hip_measurements: hip || undefined,
      measurement_unit: 'cm',
      images,
      colors,
      sizes,
      extraction_source: source,
      ai_metadata: {
        overall_confidence: warnings.length > 2 ? 0.65 : 0.82,
        fields,
        warnings,
        suggested_sku: sku,
        duplicate_matches: duplicates,
      },
    };
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private safeParseJson(text: string): Record<string, any> | null {
    // Remove markdown code fences if present
    let clean = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```\s*$/i, '')
      .trim();

    try {
      return JSON.parse(clean);
    } catch {
      // Try to find the first { ... } or [ ... ] block
      const objMatch = clean.match(/\{[\s\S]*\}/);
      if (objMatch) {
        try {
          return JSON.parse(objMatch[0]);
        } catch {}
      }
      return null;
    }
  }

  private normalizeCategory(raw: string): string {
    const valid = [
      'Dresses',
      'Co-ord Sets',
      'Tops & Blouses',
      'Jumpsuits',
      'Outerwear',
      'Skirts & Trousers',
    ];
    if (!raw) return 'Dresses';
    const lower = raw.toLowerCase();
    for (const v of valid) {
      if (lower.includes(v.toLowerCase()) || v.toLowerCase().includes(lower)) {
        return v;
      }
    }
    // Partial matches
    if (lower.includes('dress') || lower.includes('gown')) return 'Dresses';
    if (lower.includes('coord') || lower.includes('set') || lower.includes('co-ord')) return 'Co-ord Sets';
    if (lower.includes('top') || lower.includes('blouse') || lower.includes('shirt')) return 'Tops & Blouses';
    if (lower.includes('jump') || lower.includes('romper')) return 'Jumpsuits';
    if (lower.includes('jacket') || lower.includes('coat') || lower.includes('blazer') || lower.includes('outer')) return 'Outerwear';
    if (lower.includes('skirt') || lower.includes('trouser') || lower.includes('pant')) return 'Skirts & Trousers';
    return 'Dresses';
  }

  private findDuplicates(
    title: string,
    sku: string,
    catalog: Product[]
  ): { product_id: string; sku: string; title: string; similarity_score: number }[] {
    if (!title && !sku) return [];
    const matches: { product_id: string; sku: string; title: string; similarity_score: number }[] = [];
    const cleanTitle = title.toLowerCase().replace(/[^a-z0-9]/g, ' ');
    const titleWords = new Set(cleanTitle.split(/\s+/).filter((w) => w.length > 3));

    for (const prod of catalog) {
      // Exact SKU match
      if (sku && prod.sku.toLowerCase() === sku.toLowerCase()) {
        matches.push({ product_id: prod.id, sku: prod.sku, title: prod.title, similarity_score: 1.0 });
        continue;
      }
      // Title similarity
      if (titleWords.size === 0) continue;
      const existingClean = prod.title.toLowerCase().replace(/[^a-z0-9]/g, ' ');
      const existingWords = existingClean.split(/\s+/).filter((w) => w.length > 3);
      let shared = 0;
      for (const w of existingWords) {
        if (titleWords.has(w)) shared++;
      }
      const score =
        existingWords.length > 0
          ? (shared * 2) / (titleWords.size + existingWords.length)
          : 0;
      if (score >= 0.55) {
        matches.push({
          product_id: prod.id,
          sku: prod.sku,
          title: prod.title,
          similarity_score: Math.round(score * 100) / 100,
        });
      }
    }

    return matches.sort((a, b) => b.similarity_score - a.similarity_score);
  }
}

export const aiExtractor = new AiCatalogueExtractor();
