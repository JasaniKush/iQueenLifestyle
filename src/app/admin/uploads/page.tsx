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
  Film,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Info,
  Loader2,
} from 'lucide-react';

export default function AiUploadPage() {
  const router = useRouter();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      validFiles.push(files[i]);
    }
    setSelectedFiles((prev) => [...prev, ...validFiles]);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (idx: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUploadAndExtract = async () => {
    if (selectedFiles.length === 0) {
      alert('Please select or drop at least one catalogue file.');
      return;
    }

    try {
      setIsProcessing(true);
      setError(null);
      setProgress(15);
      setProcessingStage('Uploading catalogue files to secure storage...');

      const formData = new FormData();
      selectedFiles.forEach((f) => formData.append('files', f));
      formData.append('notes', notes);
      formData.append('adminEmail', 'admin@iqueenlifestyle.com');

      // Stage 2
      setTimeout(() => {
        setProgress(40);
        setProcessingStage('Running Multimodal AI Vision & Optical Character Extraction...');
      }, 700);

      // Stage 3
      setTimeout(() => {
        setProgress(70);
        setProcessingStage('Detecting garment silhouettes, tech-pack specs & duplicate analysis...');
      }, 1500);

      const res = await fetch('/api/ai/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setProgress(100);
        setProcessingStage('AI Extraction Complete! Created draft product records.');
        setResult(data);
      } else {
        setError(data.error || 'Failed to process AI extraction');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Quick preset test files generator so admin can test instantly with 1 click
  const loadSamplePdfPreset = () => {
    const fakeFile = new File(['Sample fashion lookbook content'], 'iQueen_AutumnWinter_Catalogue_2026.pdf', {
      type: 'application/pdf',
    });
    setSelectedFiles([fakeFile]);
  };

  const loadSampleExcelPreset = () => {
    const fakeFile = new File(['SKU,Title,Fabric,Category\nIQL-01,Empress Satin Dress,Satin,Dresses'], 'iQueen_LineSheet_Suits_Summer.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    setSelectedFiles([fakeFile]);
  };

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pt-4">
        {/* Header */}
        <div>
          <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-700">
            Multimodal Intelligence Engine
          </span>
          <h1 className="font-serif text-3xl font-bold text-charcoal-900 flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-gold-600" />
            AI Catalogue Upload & Extraction Engine
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 max-w-2xl mt-1">
            Upload PDF lookbooks, Excel line sheets, garment photographs, or ZIP packages. Our vision-capable AI model automatically parses garments, segments photographs, detects fabrics & cuts, and flags missing measurements for admin review.
          </p>
        </div>

        {/* Supported Format Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          <div className="p-3 rounded-lg bg-white border border-charcoal-200 text-center space-y-1 shadow-2xs">
            <FileText className="w-5 h-5 text-red-600 mx-auto" />
            <div className="text-xs font-bold text-charcoal-800">PDF</div>
            <div className="text-[10px] text-charcoal-500">Lookbooks</div>
          </div>

          <div className="p-3 rounded-lg bg-white border border-charcoal-200 text-center space-y-1 shadow-2xs">
            <ImageIcon className="w-5 h-5 text-blue-600 mx-auto" />
            <div className="text-xs font-bold text-charcoal-800">Images</div>
            <div className="text-[10px] text-charcoal-500">JPG, PNG, WebP</div>
          </div>

          <div className="p-3 rounded-lg bg-white border border-charcoal-200 text-center space-y-1 shadow-2xs">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600 mx-auto" />
            <div className="text-xs font-bold text-charcoal-800">Spreadsheets</div>
            <div className="text-[10px] text-charcoal-500">XLSX, CSV</div>
          </div>

          <div className="p-3 rounded-lg bg-white border border-charcoal-200 text-center space-y-1 shadow-2xs">
            <Archive className="w-5 h-5 text-amber-600 mx-auto" />
            <div className="text-xs font-bold text-charcoal-800">ZIP Archive</div>
            <div className="text-[10px] text-charcoal-500">Bulk Photos</div>
          </div>

          <div className="p-3 rounded-lg bg-white border border-charcoal-200 text-center space-y-1 shadow-2xs">
            <Film className="w-5 h-5 text-purple-600 mx-auto" />
            <div className="text-xs font-bold text-charcoal-800">Video</div>
            <div className="text-[10px] text-charcoal-500">MP4 Previews</div>
          </div>

          <div className="p-3 rounded-lg bg-gold-50 border border-gold-300 text-center space-y-1 shadow-2xs">
            <Sparkles className="w-5 h-5 text-gold-700 mx-auto" />
            <div className="text-xs font-bold text-gold-900">Multimodal</div>
            <div className="text-[10px] text-gold-700">Auto Provenance</div>
          </div>
        </div>

        {/* Dropzone Container */}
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
              Drag & Drop Fashion Catalogue Files Here
            </h3>
            <p className="text-xs text-charcoal-500 max-w-md mx-auto mt-1">
              Supports single and bulk uploads up to 100MB per file. Automatically extracts text, tables, and photos.
            </p>

            <div className="pt-4 flex items-center justify-center gap-3">
              <label className="px-5 py-2.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-wider rounded transition cursor-pointer shadow-sm">
                <span>Browse Files</span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.xlsx,.xls,.csv,.jpg,.jpeg,.png,.webp,.zip,.mp4"
                  onChange={(e) => handleFiles(e.target.files)}
                  className="hidden"
                />
              </label>

              <span className="text-xs text-charcoal-400">or try presets:</span>

              <button
                type="button"
                onClick={loadSamplePdfPreset}
                className="text-xs font-semibold px-3 py-1.5 bg-champagne-100 hover:bg-champagne-200 text-charcoal-800 rounded border border-gold-300 transition"
              >
                + Test PDF Lookbook
              </button>

              <button
                type="button"
                onClick={loadSampleExcelPreset}
                className="text-xs font-semibold px-3 py-1.5 bg-champagne-100 hover:bg-champagne-200 text-charcoal-800 rounded border border-gold-300 transition"
              >
                + Test Line Sheet
              </button>
            </div>
          </div>

          {/* Selected Files List */}
          {selectedFiles.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs font-semibold text-charcoal-700">
                <span>Selected Files ({selectedFiles.length}):</span>
                <button
                  type="button"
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
                    className="p-3 rounded-lg border border-charcoal-200 bg-charcoal-50/50 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 text-gold-600 flex-shrink-0" />
                      <span className="truncate font-medium text-charcoal-900">{file.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="text-charcoal-400 hover:text-red-600 text-sm font-bold px-1"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Batch Notes */}
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Internal Batch Notes / Collection Reference (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Autumn/Winter 2026 Milan runway production line sample"
              className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
            />
          </div>

          {/* Error notice */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Progress Indicator */}
          {isProcessing && (
            <div className="p-5 rounded-lg bg-gold-50/60 border border-gold-300 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-gold-900 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-gold-600" />
                  {processingStage}
                </span>
                <span className="font-mono font-bold text-gold-900">{progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-gold-200 overflow-hidden">
                <div
                  className="h-full bg-gold-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-[11px] text-charcoal-600 italic">
                Strict Accuracy Protocol: AI will never hallucinate garment measurements. Unspecified metrics are marked as missing for manual review.
              </div>
            </div>
          )}

          {/* Extraction Success Card */}
          {result && (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-300 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-bold text-emerald-950">
                    Extraction Successful! {result.productsCount} New Garment Draft(s) Created
                  </h3>
                  <p className="text-xs text-emerald-800 mt-1">
                    Products have been imported as <strong>Pending Review</strong> drafts. Inspect extracted fabrics, sleeve cuts, confidence scores, and verify missing measurements before publishing.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  onClick={() => router.push('/admin/products?status=pending_review')}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition shadow-sm"
                >
                  <span>Open AI Review Queue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    setResult(null);
                    setSelectedFiles([]);
                  }}
                  className="px-4 py-2.5 bg-white text-emerald-900 border border-emerald-300 rounded text-xs font-semibold uppercase tracking-wider hover:bg-emerald-100 transition"
                >
                  Upload Another Catalogue
                </button>
              </div>
            </div>
          )}

          {/* Submit Action Button */}
          {!result && (
            <div className="pt-2">
              <button
                type="button"
                onClick={handleUploadAndExtract}
                disabled={isProcessing || selectedFiles.length === 0}
                className="w-full py-3.5 bg-charcoal-900 hover:bg-gold-600 disabled:bg-charcoal-300 text-white font-bold text-xs uppercase tracking-widest rounded transition flex items-center justify-center gap-2 shadow-md"
              >
                <Sparkles className="w-4 h-4 text-gold-400" />
                <span>Start AI Multimodal Catalogue Extraction</span>
              </button>
            </div>
          )}
        </div>

        {/* AI Accuracy & Provenance Rules Notice */}
        <div className="p-5 rounded-lg bg-champagne-50/40 border border-gold-200 text-xs text-charcoal-700 space-y-2">
          <div className="flex items-center gap-2 font-bold text-charcoal-900">
            <Info className="w-4 h-4 text-gold-600" />
            AI Multimodal Verification Standard
          </div>
          <p className="text-[11px] text-charcoal-600 leading-relaxed">
            Our extraction engine strictly tags every field with its provenance: <strong>Direct Extraction</strong> (from PDF text/tables), <strong>Visually Detected</strong> (from garment photos), or <strong>Missing</strong>. If bust, waist, or hip measurements are absent from the document, the engine leaves them blank and requires admin sign-off before a style can be published to approved buyers.
          </p>
        </div>
      </div>
    </div>
  );
}
