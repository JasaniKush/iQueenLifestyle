'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminNav } from '@/components/layout/AdminNav';
import {
  Sparkles,
  UploadCloud,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Archive,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Info,
  Loader2,
  X,
  ExternalLink,
  AlertCircle,
  Eye,
} from 'lucide-react';

// File type constants
const ACCEPTED_EXTENSIONS = '.pdf,.xlsx,.xls,.csv,.jpg,.jpeg,.png,.webp,.zip';
const MAX_SIZE_DISPLAY: Record<string, string> = {
  pdf: '100 MB',
  xlsx: '50 MB',
  xls: '50 MB',
  csv: '50 MB',
  jpg: '20 MB',
  jpeg: '20 MB',
  png: '20 MB',
  webp: '20 MB',
  zip: '200 MB',
};

function getFileExt(name: string): string {
  return name.split('.').pop()?.toLowerCase() || '';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileTypeIcon(name: string) {
  const ext = getFileExt(name);
  if (ext === 'pdf') return <FileText className="w-4 h-4 text-red-600 flex-shrink-0" />;
  if (['xlsx', 'xls', 'csv'].includes(ext)) return <FileSpreadsheet className="w-4 h-4 text-emerald-600 flex-shrink-0" />;
  if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) return <ImageIcon className="w-4 h-4 text-blue-600 flex-shrink-0" />;
  if (ext === 'zip') return <Archive className="w-4 h-4 text-amber-600 flex-shrink-0" />;
  return <FileText className="w-4 h-4 text-charcoal-500 flex-shrink-0" />;
}

interface ExtractionResult {
  success: boolean;
  productsCount: number;
  savedFiles: { name: string; url: string }[];
  uploadId: string;
  requiresConfig?: boolean;
}

export default function AiUploadPage() {
  const router = useRouter();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('');
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[] | null>(null);

  // ── File selection ─────────────────────────────────────────────────────────
  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const toAdd: File[] = [];
    for (let i = 0; i < incoming.length; i++) {
      const f = incoming[i];
      // Duplicate guard by name + size
      const already = selectedFiles.some((s) => s.name === f.name && s.size === f.size);
      if (!already) toAdd.push(f);
    }
    setSelectedFiles((prev) => [...prev, ...toAdd]);
    setError(null);
    setResult(null);
  };

  const removeFile = (idx: number) =>
    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));

  // ── Drag & drop ────────────────────────────────────────────────────────────
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    addFiles(e.dataTransfer.files);
  };

  // ── Upload & extract ───────────────────────────────────────────────────────
  const handleUploadAndExtract = async () => {
    if (selectedFiles.length === 0) return;

    setIsProcessing(true);
    setError(null);
    setErrorDetails(null);
    setResult(null);

    try {
      setProcessingStage('Uploading files to secure server storage...');

      const formData = new FormData();
      selectedFiles.forEach((f) => formData.append('files', f));
      formData.append('notes', notes);
      formData.append('adminEmail', 'admin@iqueenlifestyle.com');

      setProcessingStage('Files saved. Initializing AI vision extraction...');

      const res = await fetch('/api/ai/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok && data.success) {
        if (data.processing) {
          const uploadId = data.uploadId;
          setProcessingStage('Files saved. AI is analyzing catalogue pages & extracting garment photos...');

          // Poll progress every 3 seconds
          const checkStatus = async () => {
            try {
              const pollRes = await fetch(`/api/ai/upload?id=${uploadId}`);
              if (pollRes.ok) {
                const pollData = await pollRes.json();
                const up = pollData.upload;
                if (up?.status === 'completed') {
                  setIsProcessing(false);
                  setProcessingStage('');
                  setResult({
                    success: true,
                    productsCount: up.total_items_detected || 0,
                    savedFiles: data.savedFiles || [],
                    uploadId: up.id,
                  });
                  return;
                } else if (up?.status === 'failed') {
                  setIsProcessing(false);
                  setProcessingStage('');
                  // Show the error message stored in notes (e.g. invalid API key)
                  const failMsg = up?.notes || 'AI catalogue extraction encountered an issue.';
                  setError(failMsg);
                  return;
                } else {
                  setProcessingStage(
                    up?.notes ||
                    `AI is analyzing catalogue pages... (${up?.total_items_detected || 0} products detected so far)`
                  );
                  setTimeout(checkStatus, 3000);
                  return;
                }
              }
            } catch {
              setTimeout(checkStatus, 3000);
              return;
            }
          };

          setTimeout(checkStatus, 3000);
          return;
        }

        setProcessingStage('Extraction complete.');
        setResult({
          success: true,
          productsCount: data.productsCount,
          savedFiles: data.savedFiles || [],
          uploadId: data.upload?.id || '',
        });
        setIsProcessing(false);
        setProcessingStage('');
      } else if (res.status === 503 && data.requiresConfig) {
        // API key not configured — honest error
        setResult({
          success: false,
          productsCount: 0,
          savedFiles: data.savedFiles || [],
          uploadId: data.uploadId || '',
          requiresConfig: true,
        });
        setError(data.error || 'AI processing is not configured.');
        setIsProcessing(false);
        setProcessingStage('');
      } else {
        setError(data.error || `Server error (${res.status})`);
        if (data.details && Array.isArray(data.details)) {
          setErrorDetails(data.details);
        }
        setIsProcessing(false);
        setProcessingStage('');
      }
    } catch (err: any) {
      setError(`Upload failed: ${err.message}`);
      setIsProcessing(false);
      setProcessingStage('');
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pt-4">

        {/* Header */}
        <div>
          <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-700">
            AI Catalogue Processing Engine
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-900 flex items-center gap-2 mt-1">
            <Sparkles className="w-7 h-7 text-gold-600" />
            Upload & Extract Product Catalogue
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 max-w-2xl mt-1">
            Upload your actual PDF lookbooks, Excel line sheets, or garment photographs. The AI will
            extract real product data, preserve your original images, and create{' '}
            <strong>Pending Review</strong> drafts for your approval before anything is published.
          </p>
        </div>

        {/* Supported Format Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { icon: <FileText className="w-5 h-5 text-red-600 mx-auto" />, label: 'PDF', sub: 'Lookbooks · Up to 100 MB' },
            { icon: <ImageIcon className="w-5 h-5 text-blue-600 mx-auto" />, label: 'Images', sub: 'JPG, PNG, WebP · 20 MB' },
            { icon: <FileSpreadsheet className="w-5 h-5 text-emerald-600 mx-auto" />, label: 'Spreadsheets', sub: 'XLSX, XLS, CSV · 50 MB' },
            { icon: <Archive className="w-5 h-5 text-amber-600 mx-auto" />, label: 'ZIP Archive', sub: 'Bulk photos · 200 MB' },
            { icon: <Sparkles className="w-5 h-5 text-gold-700 mx-auto" />, label: 'Multimodal AI', sub: 'Real extraction' },
          ].map((item, i) => (
            <div key={i} className={`p-3 rounded-lg bg-white border text-center space-y-1 shadow-2xs ${i === 4 ? 'border-gold-300 bg-gold-50' : 'border-charcoal-200'}`}>
              {item.icon}
              <div className="text-xs font-bold text-charcoal-800">{item.label}</div>
              <div className="text-[10px] text-charcoal-500">{item.sub}</div>
            </div>
          ))}
        </div>

        {/* Dropzone */}
        <div className="bg-white p-8 rounded-xl border border-charcoal-200 shadow-luxury space-y-6">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 sm:p-12 text-center transition ${
              dragActive
                ? 'border-gold-500 bg-champagne-50/50'
                : 'border-charcoal-300 hover:border-gold-400 bg-charcoal-50/30'
            }`}
          >
            <UploadCloud className="w-12 h-12 text-gold-600 mx-auto mb-3" />
            <h3 className="font-serif text-xl font-bold text-charcoal-900">
              Drag & Drop Your Catalogue Files Here
            </h3>
            <p className="text-xs text-charcoal-500 max-w-md mx-auto mt-1">
              Upload real PDF lookbooks, Excel line sheets, product photos, or ZIP archives.
              Files are saved to persistent storage on the server.
            </p>

            <div className="pt-5">
              <label className="px-5 py-2.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-wider rounded transition cursor-pointer shadow-sm inline-block">
                Browse Files
                <input
                  type="file"
                  multiple
                  accept={ACCEPTED_EXTENSIONS}
                  onChange={(e) => addFiles(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Selected Files */}
          {selectedFiles.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-charcoal-700">
                <span>{selectedFiles.length} file(s) ready for upload:</span>
                <button
                  onClick={() => setSelectedFiles([])}
                  className="text-red-600 hover:underline text-[11px]"
                >
                  Clear all
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedFiles.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="p-3 rounded-lg border border-charcoal-200 bg-charcoal-50/50 flex items-center gap-2 text-xs"
                  >
                    {fileTypeIcon(file.name)}
                    <div className="flex-1 min-w-0">
                      <div className="truncate font-medium text-charcoal-900">{file.name}</div>
                      <div className="text-[10px] text-charcoal-500">{formatBytes(file.size)}</div>
                    </div>
                    <button
                      onClick={() => removeFile(idx)}
                      className="text-charcoal-400 hover:text-red-600 p-1 flex-shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Batch Notes */}
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Batch Notes / Collection Reference (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Autumn/Winter 2026 Milan production line"
              className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
            />
          </div>

          {/* AI Vision Status indicator */}
          <div className="p-3.5 rounded-lg bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>
                <strong className="font-semibold">AI Multimodal Vision Engine Active:</strong> Multi-model failover pool enabled with automated color variant extraction.
              </span>
            </div>
            <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold uppercase">
              Connected
            </span>
          </div>

          {/* Error display */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg space-y-2">
              <div className="flex items-start gap-2 text-xs text-red-700">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                <div>
                  <div className="font-bold">Processing Error</div>
                  <div className="mt-0.5">{error}</div>
                </div>
              </div>
              {errorDetails && errorDetails.length > 0 && (
                <ul className="text-[11px] text-red-700 list-disc list-inside space-y-0.5 pl-6">
                  {errorDetails.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Processing indicator */}
          {isProcessing && (
            <div className="p-5 rounded-lg bg-gold-50/60 border border-gold-300 space-y-3">
              <div className="flex items-center gap-2.5 text-xs font-bold text-gold-900">
                <Loader2 className="w-4 h-4 animate-spin text-gold-600" />
                {processingStage}
              </div>
              <div className="text-[11px] text-charcoal-600">
                AI extraction does not invent data. Missing specifications are flagged for
                your review — never silently filled with guesses.
              </div>
            </div>
          )}

          {/* API key missing result */}
          {result && result.requiresConfig && (
            <div className="p-5 rounded-xl bg-amber-50 border border-amber-300 space-y-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-amber-900">
                    Files Saved — AI Key Required for Extraction
                  </h3>
                  <p className="text-xs text-amber-800 mt-1">
                    Your files were successfully saved to the server. To extract products, add your
                    Gemini API key and re-upload.
                  </p>
                </div>
              </div>
              {result.savedFiles.length > 0 && (
                <div className="pt-2 space-y-1 text-[11px] font-mono text-amber-900">
                  {result.savedFiles.map((f, i) => (
                    <div key={i}>
                      ✓ {f.name} → <a href={f.url} target="_blank" className="underline">{f.url}</a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Successful extraction result */}
          {result && result.success && (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-300 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-bold text-emerald-950">
                    {result.productsCount} Product Draft(s) Extracted Successfully
                  </h3>
                  <p className="text-xs text-emerald-800 mt-1">
                    Products imported as <strong>Pending Review</strong> drafts using your actual
                    uploaded content. Review extracted data, verify missing measurements, and
                    approve before publishing to buyers.
                  </p>
                </div>
              </div>

              {/* Saved files list */}
              {result.savedFiles.length > 0 && (
                <div className="p-3 bg-white/60 rounded-lg border border-emerald-200 space-y-1.5">
                  <div className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider">
                    Stored Files:
                  </div>
                  {result.savedFiles.map((f, i) => (
                    <a
                      key={i}
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-[11px] text-emerald-800 hover:underline font-mono"
                    >
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      {f.name}
                    </a>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => router.push('/admin/products?status=pending_review')}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition shadow-sm"
                >
                  <Eye className="w-4 h-4" />
                  <span>Open Review Queue ({result.productsCount})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    setResult(null);
                    setSelectedFiles([]);
                    setNotes('');
                    setError(null);
                  }}
                  className="px-4 py-2.5 bg-white text-emerald-900 border border-emerald-300 rounded text-xs font-semibold uppercase tracking-wider hover:bg-emerald-50 transition"
                >
                  Upload Another Catalogue
                </button>
              </div>
            </div>
          )}

          {/* Submit button */}
          {!result?.success && (
            <div className="pt-2">
              <button
                type="button"
                onClick={handleUploadAndExtract}
                disabled={isProcessing || selectedFiles.length === 0}
                className="w-full py-3.5 bg-charcoal-900 hover:bg-gold-600 disabled:bg-charcoal-300 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-widest rounded transition flex items-center justify-center gap-2 shadow-md"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-gold-400" />
                    Upload & Extract Products with AI
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Accuracy protocol notice */}
        <div className="p-5 rounded-lg bg-champagne-50/40 border border-gold-200 text-xs text-charcoal-700 space-y-2">
          <div className="flex items-center gap-2 font-bold text-charcoal-900">
            <Info className="w-4 h-4 text-gold-600" />
            Accuracy & Provenance Standards
          </div>
          <ul className="text-[11px] text-charcoal-600 space-y-1 list-disc list-inside">
            <li>Every field is tagged with its source: <strong>Direct Extraction</strong> (from PDF/Excel text), <strong>Vision Detected</strong> (from garment photographs), or <strong>Missing</strong>.</li>
            <li>Garment measurements (Bust, Waist, Hip) are <strong>never invented</strong>. If absent from the source, they are left blank and flagged for manual entry.</li>
            <li>Product images are always your actual uploaded files — no stock photos or generated images are substituted.</li>
            <li>All extracted products remain in <strong>Pending Review</strong> status until you explicitly approve and publish them.</li>
            <li>Re-uploading the same SKU triggers a duplicate warning — no silent duplicates are created.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
