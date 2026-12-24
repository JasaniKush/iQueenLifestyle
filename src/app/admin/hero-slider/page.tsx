'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AdminNav } from '@/components/layout/AdminNav';
import { useAuth } from '@/lib/auth-context';
import { HeroSlide } from '@/types/database';
import {
  Plus,
  Edit3,
  Trash2,
  X,
  UploadCloud,
  ArrowUp,
  ArrowDown,
  Loader2,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';

const VALID_ROUTE_PRESETS = [
  { label: 'Wholesale Catalogue (/catalogue)', value: '/catalogue' },
  { label: 'Collections (/collections)', value: '/collections' },
  { label: 'Buyer Registration (/register)', value: '/register' },
  { label: 'Contact & Export (/contact)', value: '/contact' },
  { label: 'About Us (/about)', value: '/about' },
  { label: 'Manufacturing (/manufacturing)', value: '/manufacturing' },
];

export default function AdminHeroSliderPage() {
  const router = useRouter();
  const { user, isAdmin, isLoading: authLoading } = useAuth();

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [intervalSeconds, setIntervalSeconds] = useState<number>(5);
  const [savingInterval, setSavingInterval] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Add / Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formMobileImageUrl, setFormMobileImageUrl] = useState('');
  const [formHeading, setFormHeading] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formCtaText, setFormCtaText] = useState('');
  const [formCtaUrl, setFormCtaUrl] = useState('/catalogue');
  const [formSecCtaText, setFormSecCtaText] = useState('');
  const [formSecCtaUrl, setFormSecCtaUrl] = useState('');
  const [formOrder, setFormOrder] = useState(1);
  const [formIsActive, setFormIsActive] = useState(true);
  const [uploadingDesktop, setUploadingDesktop] = useState(false);
  const [uploadingMobile, setUploadingMobile] = useState(false);
  const [savingSlide, setSavingSlide] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<HeroSlide | null>(null);
  const [deleting, setDeleting] = useState(false);

  const authHeaders = useMemo(
    () => ({
      'x-user-email': user?.email || 'admin@iqueenlifestyle.com',
    }),
    [user?.email]
  );

  const fetchConfig = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await fetch('/api/hero-slides', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load hero slider.');
      setSlides(Array.isArray(data.slides) ? data.slides : []);
      if (data.settings?.autoplay_interval_seconds) {
        setIntervalSeconds(data.settings.autoplay_interval_seconds);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load hero slider.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const activeSlidesCount = useMemo(
    () => slides.filter((s) => s.is_active && s.image_url?.trim()).length,
    [slides]
  );

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleSaveInterval = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      setSavingInterval(true);
      const res = await fetch('/api/hero-slides', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ autoplay_interval_seconds: Number(intervalSeconds) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save interval.');
      router.refresh();
      showToast(`Autoplay transition interval updated to ${data.settings?.autoplay_interval_seconds || intervalSeconds} seconds.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save interval.');
    } finally {
      setSavingInterval(false);
    }
  };

  const openCreateModal = () => {
    const nextOrder = slides.reduce((max, s) => (s.display_order > max ? s.display_order : max), 0) + 1;
    setEditingSlide(null);
    setFormImageUrl('');
    setFormMobileImageUrl('');
    setFormHeading('');
    setFormSubtitle('');
    setFormCtaText('Explore Catalogue');
    setFormCtaUrl('/catalogue');
    setFormSecCtaText('');
    setFormSecCtaUrl('');
    setFormOrder(nextOrder);
    setFormIsActive(true);
    setModalError(null);
    setShowModal(true);
  };

  const openEditModal = (slide: HeroSlide) => {
    setEditingSlide(slide);
    setFormImageUrl(slide.image_url || '');
    setFormMobileImageUrl(slide.mobile_image_url || '');
    setFormHeading(slide.heading || '');
    setFormSubtitle(slide.subtitle || '');
    setFormCtaText(slide.cta_text || '');
    setFormCtaUrl(slide.cta_url || '');
    setFormSecCtaText(slide.secondary_cta_text || '');
    setFormSecCtaUrl(slide.secondary_cta_url || '');
    setFormOrder(slide.display_order || 1);
    setFormIsActive(slide.is_active);
    setModalError(null);
    setShowModal(true);
  };

  const uploadHeroImage = async (file: File, target: 'desktop' | 'mobile') => {
    try {
      if (target === 'desktop') setUploadingDesktop(true);
      else setUploadingMobile(true);
      setModalError(null);

      const fd = new FormData();
      fd.append('image', file);

      const res = await fetch('/api/products/upload-image', {
        method: 'POST',
        headers: authHeaders,
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Image upload failed.');
      }

      if (target === 'desktop') setFormImageUrl(data.imageUrl);
      else setFormMobileImageUrl(data.imageUrl);
    } catch (err: any) {
      setModalError(err.message || 'Image upload failed.');
    } finally {
      if (target === 'desktop') setUploadingDesktop(false);
      else setUploadingMobile(false);
    }
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!formImageUrl.trim()) {
      setModalError('Please upload or provide a valid desktop hero image.');
      return;
    }

    if (
      editingSlide &&
      editingSlide.is_active &&
      !formIsActive &&
      activeSlidesCount <= 1
    ) {
      setModalError(
        'Cannot disable the final active hero slide. At least one active hero image must remain on the homepage.'
      );
      return;
    }

    try {
      setSavingSlide(true);
      const payload = {
        image_url: formImageUrl.trim(),
        mobile_image_url: formMobileImageUrl.trim(),
        heading: formHeading.trim(),
        subtitle: formSubtitle.trim(),
        cta_text: formCtaText.trim(),
        cta_url: formCtaUrl.trim(),
        secondary_cta_text: formSecCtaText.trim(),
        secondary_cta_url: formSecCtaUrl.trim(),
        display_order: Number(formOrder) || 1,
        is_active: formIsActive,
      };

      const res = editingSlide
        ? await fetch(`/api/hero-slides/${editingSlide.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...authHeaders },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/hero-slides', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders },
            body: JSON.stringify(payload),
          });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save slide.');

      setShowModal(false);
      setEditingSlide(null);
      await fetchConfig();
      router.refresh();
      showToast(editingSlide ? 'Hero slide updated.' : 'New hero slide added.');
    } catch (err: any) {
      setModalError(err.message || 'Failed to save slide.');
    } finally {
      setSavingSlide(false);
    }
  };

  const handleToggleActive = async (slide: HeroSlide) => {
    setErrorMsg(null);
    if (slide.is_active && activeSlidesCount <= 1) {
      setErrorMsg(
        'Cannot disable the final active hero slide. At least one active hero image must always remain.'
      );
      return;
    }
    try {
      setBusyId(slide.id);
      const res = await fetch(`/api/hero-slides/${slide.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ is_active: !slide.is_active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to update slide status.');
      await fetchConfig();
      router.refresh();
      showToast(`Slide is now ${!slide.is_active ? 'Active' : 'Disabled'}.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update slide status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReorder = async (index: number, delta: number) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const reordered = [...slides];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    try {
      setBusyId(moved.id);
      const res = await fetch('/api/hero-slides', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ orderedIds: reordered.map((s) => s.id) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to reorder slides.');
      await fetchConfig();
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reorder slides.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setErrorMsg(null);
    try {
      setDeleting(true);
      const res = await fetch(`/api/hero-slides/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to delete slide.');
      setDeleteTarget(null);
      await fetchConfig();
      router.refresh();
      showToast('Hero slide deleted.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete slide.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  if (!authLoading && !isAdmin) {
    return (
      <div className="space-y-6 pb-20">
        <AdminNav />
        <div className="max-w-xl mx-auto px-4 pt-16 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-charcoal-900">
            Administrator Access Required
          </h1>
          <p className="text-xs text-charcoal-600">
            Please sign in with an authorized administrator account to manage homepage hero slides.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
              Homepage Campaign Showcase
            </span>
            <h1 className="font-serif text-3xl font-bold text-charcoal-900">
              Homepage Hero Slider Management
            </h1>
            <p className="text-xs text-charcoal-600 max-w-2xl mt-1">
              Upload, reorder, and customize full-screen homepage hero campaign slides and autoplay timing.
              At least <strong>one active hero image</strong> must always remain enabled.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="px-3.5 py-2.5 bg-white border border-charcoal-300 hover:border-gold-500 text-charcoal-800 text-xs font-semibold rounded inline-flex items-center gap-1.5 transition"
            >
              <span>Preview Homepage</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={openCreateModal}
              className="px-4 py-2.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Slide</span>
            </button>
          </div>
        </div>

        {/* Autoplay Timing & Summary Bar */}
        <div className="bg-white rounded-xl border border-charcoal-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-4 text-xs">
            <div className="px-3 py-2 rounded-lg bg-champagne-50 border border-gold-200">
              <span className="text-charcoal-500 block text-[10px] uppercase font-bold">Total Slides</span>
              <strong className="font-serif text-lg text-charcoal-900">{slides.length}</strong>
            </div>
            <div className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200">
              <span className="text-emerald-700 block text-[10px] uppercase font-bold">Active Slides</span>
              <strong className="font-serif text-lg text-emerald-800">{activeSlidesCount}</strong>
            </div>
          </div>

          <form onSubmit={handleSaveInterval} className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-semibold text-charcoal-800 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-gold-600" />
              <span>Auto-Slide Interval (Seconds):</span>
            </label>
            <input
              type="number"
              min={2}
              max={30}
              value={intervalSeconds}
              onChange={(e) => setIntervalSeconds(Number(e.target.value))}
              className="w-20 px-3 py-1.5 text-xs font-mono border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={savingInterval}
              className="px-4 py-1.5 bg-charcoal-900 hover:bg-gold-600 text-white text-xs font-semibold rounded transition flex items-center gap-1.5"
            >
              {savingInterval && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Timing</span>
            </button>
          </form>
        </div>

        {/* Alerts */}
        {successMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {successMsg}
            </span>
            <button onClick={() => setSuccessMsg(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </span>
            <button onClick={() => setErrorMsg(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Slides List */}
        {loading ? (
          <div className="py-16 text-center text-xs text-charcoal-500 bg-white rounded-xl border border-charcoal-200">
            <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-gold-600" />
            Loading hero slides...
          </div>
        ) : (
          <div className="space-y-4">
            {slides.map((slide, index) => {
              const isLastActive = slide.is_active && activeSlidesCount <= 1;
              return (
                <div
                  key={slide.id}
                  className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12"
                >
                  {/* Preview Image */}
                  <div className="lg:col-span-4 relative min-h-[200px] bg-charcoal-950 overflow-hidden">
                    <img
                      src={slide.image_url}
                      alt={slide.heading || `Hero Slide ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-charcoal-900/85 text-gold-300 font-mono text-[10px] font-bold px-2.5 py-1 rounded">
                      Order #{slide.display_order}
                    </div>
                    <div
                      className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded uppercase ${
                        slide.is_active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-charcoal-100 text-charcoal-700'
                      }`}
                    >
                      {slide.is_active ? 'Active' : 'Disabled'}
                    </div>
                  </div>

                  {/* Details & Controls */}
                  <div className="lg:col-span-8 p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <h2 className="font-serif text-xl font-bold text-charcoal-900">
                        {slide.heading || <span className="italic text-charcoal-400">(Image-only slide — no heading)</span>}
                      </h2>
                      {slide.subtitle && (
                        <p className="text-xs text-charcoal-600 leading-relaxed line-clamp-2">
                          {slide.subtitle}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                        {slide.cta_text && (
                          <span className="px-2.5 py-1 rounded bg-champagne-50 border border-gold-200 text-charcoal-800 font-medium">
                            CTA 1: <strong>{slide.cta_text}</strong> → <code>{slide.cta_url}</code>
                          </span>
                        )}
                        {slide.secondary_cta_text && (
                          <span className="px-2.5 py-1 rounded bg-charcoal-50 border border-charcoal-200 text-charcoal-700 font-medium">
                            CTA 2: <strong>{slide.secondary_cta_text}</strong> → <code>{slide.secondary_cta_url}</code>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-charcoal-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleReorder(index, -1)}
                          disabled={busyId === slide.id || index === 0}
                          className="p-1.5 rounded border border-charcoal-200 text-charcoal-700 hover:bg-champagne-50 disabled:opacity-35"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleReorder(index, 1)}
                          disabled={busyId === slide.id || index === slides.length - 1}
                          className="p-1.5 rounded border border-charcoal-200 text-charcoal-700 hover:bg-champagne-50 disabled:opacity-35"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleToggleActive(slide)}
                          disabled={busyId === slide.id}
                          title={
                            isLastActive
                              ? 'At least one active hero slide must remain enabled'
                              : slide.is_active
                              ? 'Disable slide'
                              : 'Enable slide'
                          }
                          className={`ml-2 px-3 py-1.5 rounded text-xs font-semibold transition ${
                            slide.is_active
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-charcoal-100 text-charcoal-700 border border-charcoal-200 hover:bg-charcoal-200'
                          }`}
                        >
                          {slide.is_active ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(slide)}
                          className="px-3 py-1.5 bg-charcoal-900 hover:bg-gold-600 text-white text-xs font-semibold rounded inline-flex items-center gap-1.5 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit / Replace Image</span>
                        </button>

                        <button
                          onClick={() => {
                            if (isLastActive) {
                              setErrorMsg(
                                'Cannot delete the final active hero image. Add or activate another slide first.'
                              );
                              return;
                            }
                            setDeleteTarget(slide);
                          }}
                          className={`px-3 py-1.5 border rounded text-xs font-semibold inline-flex items-center gap-1 transition ${
                            isLastActive
                              ? 'border-charcoal-200 text-charcoal-400 cursor-not-allowed'
                              : 'border-red-200 text-red-600 hover:bg-red-50'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Slide Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <h3 className="font-serif text-xl font-bold text-charcoal-900">
                {editingSlide ? 'Edit Hero Slide' : 'Add New Hero Slide'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-charcoal-400 hover:text-charcoal-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSaveSlide} className="space-y-4">
              {/* Desktop / Primary Image */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Hero Image (Desktop / Landscape) *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="Upload image or paste URL..."
                    className="flex-1 px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                  <label className="px-3.5 py-2 bg-champagne-100 hover:bg-champagne-200 text-charcoal-900 text-xs font-semibold rounded cursor-pointer flex items-center gap-1.5 shrink-0">
                    <UploadCloud className="w-4 h-4" />
                    <span>{uploadingDesktop ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingDesktop}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadHeroImage(f, 'desktop');
                      }}
                    />
                  </label>
                </div>
                {formImageUrl && (
                  <div className="mt-2 relative h-40 w-full rounded-lg overflow-hidden border border-charcoal-200 bg-charcoal-950">
                    <img src={formImageUrl} alt="Hero preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Optional Mobile Image */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Mobile-Optimized Crop Image (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formMobileImageUrl}
                    onChange={(e) => setFormMobileImageUrl(e.target.value)}
                    placeholder="Leave blank to reuse main image on mobile..."
                    className="flex-1 px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                  <label className="px-3.5 py-2 bg-charcoal-100 hover:bg-charcoal-200 text-charcoal-800 text-xs font-semibold rounded cursor-pointer flex items-center gap-1.5 shrink-0">
                    <ImageIcon className="w-4 h-4" />
                    <span>{uploadingMobile ? 'Uploading...' : 'Upload Mobile'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingMobile}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadHeroImage(f, 'mobile');
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Heading (Optional)
                </label>
                <input
                  type="text"
                  value={formHeading}
                  onChange={(e) => setFormHeading(e.target.value)}
                  placeholder="e.g. Tailored for the World. Fashion Beyond Borders."
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  Subtitle / Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  placeholder="Brief editorial description..."
                  className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Primary CTA Button Text (Optional)
                  </label>
                  <input
                    type="text"
                    value={formCtaText}
                    onChange={(e) => setFormCtaText(e.target.value)}
                    placeholder="e.g. Explore Catalogue"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Primary CTA Destination Route / URL
                  </label>
                  <input
                    type="text"
                    value={formCtaUrl}
                    onChange={(e) => setFormCtaUrl(e.target.value)}
                    placeholder="/catalogue"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setFormCtaUrl(e.target.value);
                    }}
                    className="mt-1 w-full px-2 py-1 text-[11px] border border-charcoal-200 rounded bg-champagne-50/40 text-charcoal-700"
                  >
                    <option value="">Quick-select existing website route...</option>
                    {VALID_ROUTE_PRESETS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Secondary CTA Text (Optional)
                  </label>
                  <input
                    type="text"
                    value={formSecCtaText}
                    onChange={(e) => setFormSecCtaText(e.target.value)}
                    placeholder="e.g. Wholesale Buyer Registration"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Secondary CTA Route / URL
                  </label>
                  <input
                    type="text"
                    value={formSecCtaUrl}
                    onChange={(e) => setFormSecCtaUrl(e.target.value)}
                    placeholder="/register"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formOrder}
                    onChange={(e) => setFormOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-5">
                  <input
                    type="checkbox"
                    id="slideActiveToggle"
                    checked={formIsActive}
                    onChange={(e) => setFormIsActive(e.target.checked)}
                    className="w-4 h-4 text-gold-600 border-charcoal-300 rounded focus:ring-gold-500"
                  />
                  <label htmlFor="slideActiveToggle" className="text-xs font-semibold text-charcoal-800 cursor-pointer">
                    Active Slide
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-charcoal-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-charcoal-600 hover:text-charcoal-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSlide}
                  className="px-6 py-2 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5"
                >
                  {savingSlide && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{savingSlide ? 'Saving...' : editingSlide ? 'Save Slide' : 'Create Slide'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-serif text-lg font-bold text-charcoal-900">
                  Delete Hero Slide?
                </h3>
              </div>
              <button onClick={() => setDeleteTarget(null)}>
                <X className="w-4 h-4 text-charcoal-400" />
              </button>
            </div>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              Are you sure you want to delete{' '}
              <strong>{deleteTarget.heading || `Slide #${deleteTarget.display_order}`}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2 border-t border-charcoal-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-charcoal-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded flex items-center gap-1.5"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Slide</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
