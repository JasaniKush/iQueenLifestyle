'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Enquiry } from '@/types/database';
import {
  ArrowLeft,
  FileText,
  MessageSquare,
  Clock,
  CheckCircle,
  Truck,
  Building2,
  DollarSign,
} from 'lucide-react';
import Image from 'next/image';

export default function BuyerEnquiryDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnquiry();
  }, [id]);

  const fetchEnquiry = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/enquiries/${id}`);
      if (res.ok) {
        const data = await res.json();
        setEnquiry(data.enquiry);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-xs text-charcoal-500">
        Loading quotation details...
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold">Enquiry Not Found</h2>
        <Link href="/buyer/dashboard" className="text-xs text-gold-700 underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const totalQuantity = (enquiry.items || []).reduce((acc, i) => acc + i.requested_quantity, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        href="/buyer/dashboard"
        className="inline-flex items-center gap-1.5 text-xs text-charcoal-600 hover:text-gold-700 font-medium transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Buyer Dashboard
      </Link>

      {/* Header */}
      <div className="p-6 rounded-xl bg-charcoal-950 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400 font-mono">
            WHOLESALE QUOTATION ENQUIRY
          </span>
          <h1 className="font-serif text-3xl font-bold mt-1">
            {enquiry.reference_number}
          </h1>
          <p className="text-xs text-charcoal-400">
            Submitted on {new Date(enquiry.created_at).toLocaleString()} • Destination: {enquiry.destination_country}
          </p>
        </div>

        <div className="text-right">
          <div className="text-xs text-charcoal-400 uppercase font-semibold">Status</div>
          <div className="inline-block px-3 py-1 bg-gold-500 text-charcoal-950 rounded-full font-bold text-xs mt-1 uppercase">
            {enquiry.status.replace('_', ' ')}
          </div>
        </div>
      </div>

      {/* Items Breakdown Table */}
      <div className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs space-y-4 p-6">
        <h2 className="font-serif text-xl font-bold text-charcoal-900">
          Requested Garment Styles ({enquiry.items?.length || 0})
        </h2>

        <div className="divide-y divide-charcoal-200">
          {(enquiry.items || []).map((item, idx) => (
            <div key={item.id || idx} className="py-4 flex gap-4 items-center">
              <div className="w-16 h-20 relative bg-charcoal-100 rounded overflow-hidden flex-shrink-0">
                {item.product?.images?.[0]?.image_url ? (
                  <Image
                    src={item.product.images[0].image_url}
                    alt={item.product.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] text-charcoal-400">
                    No Img
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-charcoal-900 truncate">
                  {item.product?.title || 'Garment Style'}
                </h4>
                <div className="text-xs font-mono text-gold-700">
                  SKU: {item.product?.sku || 'N/A'}
                </div>
                <div className="text-xs text-charcoal-600 mt-1 flex gap-3">
                  <span>Color: <strong>{item.requested_color}</strong></span>
                  <span>Size: <strong>{item.requested_size}</strong></span>
                  <span>Quantity: <strong>{item.requested_quantity} pcs</strong></span>
                </div>
                {item.target_price_note && (
                  <div className="text-[11px] text-charcoal-500 italic mt-0.5">
                    Buyer Note: {item.target_price_note}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-charcoal-200 flex justify-between items-center text-sm font-bold text-charcoal-900">
          <span>Total Requested Order Volume:</span>
          <span>{totalQuantity} pcs</span>
        </div>
      </div>

      {/* Internal Notes / Quotation from Admin */}
      {enquiry.internal_notes && (
        <div className="p-6 rounded-xl bg-champagne-50 border border-gold-200 space-y-2">
          <h3 className="font-serif text-lg font-bold text-charcoal-900">
            Export Desk Merchandising Response
          </h3>
          <p className="text-xs text-charcoal-700 leading-relaxed whitespace-pre-line">
            {enquiry.internal_notes}
          </p>
        </div>
      )}

      {/* WhatsApp follow-up */}
      <div className="p-6 rounded-xl bg-charcoal-50 border border-charcoal-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-charcoal-900">
            Need urgent production slot confirmation?
          </h4>
          <p className="text-xs text-charcoal-500">
            Connect directly with our senior merchandising team quoting Ref: {enquiry.reference_number}.
          </p>
        </div>
        <a
          href={`https://wa.me/919820012345?text=${encodeURIComponent(
            `Hello iQueen Lifestyle, following up on Wholesale RFQ ${enquiry.reference_number} for ${enquiry.destination_country}.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition flex-shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Follow up on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
