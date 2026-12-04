'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { AdminNav } from '@/components/layout/AdminNav';
import { Collection } from '@/types/database';
import { Layers, Plus, Edit, CheckCircle, ArrowRight, Eye } from 'lucide-react';

export default function AdminCollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCover, setNewCover] = useState('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200');
  const [newSeason, setNewSeason] = useState('2026/2027');

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/collections');
      if (res.ok) {
        const data = await res.json();
        setCollections(data.collections || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const slug = newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      const res = await fetch('/api/collections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': 'admin@iqueenlifestyle.com',
        },
        body: JSON.stringify({
          title: newTitle,
          slug,
          description: newDescription,
          cover_image_url: newCover,
          display_order: collections.length + 1,
          is_published: true,
          season_year: newSeason,
        }),
      });

      if (res.ok) {
        setShowModal(false);
        setNewTitle('');
        setNewDescription('');
        fetchCollections();
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
              Lookbook Architecture
            </span>
            <h1 className="font-serif text-3xl font-bold text-charcoal-900">
              Collections Management
            </h1>
            <p className="text-xs text-charcoal-600 max-w-xl mt-1">
              Organize international Western wear lines into seasonal lookbooks and boutique collections.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs uppercase tracking-wider rounded transition flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Collection</span>
          </button>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((col) => (
            <div
              key={col.id}
              className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div className="relative h-56 bg-charcoal-100 overflow-hidden">
                <Image
                  src={col.cover_image_url}
                  alt={col.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-3 left-3 bg-charcoal-900/80 text-gold-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                  {col.season_year}
                </div>
                <div className="absolute top-3 right-3 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                  Published
                </div>
              </div>

              <div className="p-5 space-y-2">
                <h3 className="font-serif text-lg font-bold text-charcoal-900">
                  {col.title}
                </h3>
                <p className="text-xs text-charcoal-500 line-clamp-2">
                  {col.description}
                </p>
                <div className="text-[11px] font-mono text-gold-700 pt-1">
                  Slug: /{col.slug}
                </div>
              </div>

              <div className="p-4 bg-champagne-50/30 border-t border-charcoal-100 flex items-center justify-between text-xs">
                <span className="text-charcoal-600 font-medium">
                  Order: #{col.display_order}
                </span>
                <a
                  href={`/collections/${col.slug}`}
                  target="_blank"
                  className="font-semibold text-gold-700 hover:underline flex items-center gap-1"
                >
                  <span>Preview</span>
                  <Eye className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Create Collection Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-gold-200 overflow-hidden">
              <div className="p-5 border-b border-charcoal-100 bg-champagne-50/50 flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold text-charcoal-900">
                  New Western Wear Collection
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-charcoal-400 hover:text-charcoal-900 text-lg font-bold p-1"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleCreate} className="p-6 space-y-4 text-xs">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Collection Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Milan Spring Resort & Linen"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Season / Year *
                  </label>
                  <input
                    type="text"
                    required
                    value={newSeason}
                    onChange={(e) => setNewSeason(e.target.value)}
                    placeholder="e.g. 2026/2027"
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Cover Image URL
                  </label>
                  <input
                    type="text"
                    required
                    value={newCover}
                    onChange={(e) => setNewCover(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Editorial Description
                  </label>
                  <textarea
                    rows={3}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Describe aesthetics, fabrics, and target export boutique markets..."
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-charcoal-300 rounded text-charcoal-700 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-charcoal-900 hover:bg-gold-600 text-white font-bold rounded uppercase tracking-wider"
                  >
                    Create Collection
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
