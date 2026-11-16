'use client';

import React, { useState } from 'react';
import { useRfq } from '@/lib/rfq-context';
import { useAuth } from '@/lib/auth-context';
import { X, Trash2, Send, MessageSquare, CheckCircle, ArrowRight, ShieldAlert } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export const RfqDrawer: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { items, updateQuantity, removeItem, clearCart, totalUnits, generateWhatsAppLink } = useRfq();
  const { user, isApprovedBuyer } = useAuth();

  const [destinationCountry, setDestinationCountry] = useState(
    user?.company_id ? 'Europe / Middle East' : 'United Kingdom'
  );
  const [buyerMessage, setBuyerMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmitRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in or register as a wholesale buyer to submit an official quotation request.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': user.email,
        },
        body: JSON.stringify({
          buyerId: user.id,
          companyId: user.company_id,
          destinationCountry,
          message: buyerMessage,
          items: items.map((i) => ({
            productId: i.productId,
            requestedColor: i.color,
            requestedSize: i.size,
            requestedQuantity: i.quantity,
            targetPriceNote: i.targetPriceNote,
          })),
        }),
      });

      const data = await res.json();
      if (res.ok && data.enquiry) {
        setSubmitSuccess(data.enquiry.reference_number);
        clearCart();
      } else {
        alert(data.error || 'Failed to submit enquiry');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-gold-200">
          {/* Header */}
          <div className="p-5 border-b border-charcoal-100 bg-champagne-50/40 flex items-center justify-between">
            <div>
              <span className="text-[10px] tracking-widest2 text-gold-700 font-bold uppercase block">
                Wholesale Enquiry Cart
              </span>
              <h2 className="font-serif text-2xl font-bold text-charcoal-900">
                Quotation Request
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-charcoal-400 hover:text-charcoal-900 rounded-full hover:bg-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {submitSuccess ? (
              <div className="text-center py-12 px-4 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-charcoal-900">
                  Enquiry Submitted!
                </h3>
                <p className="text-xs text-charcoal-600 max-w-xs mx-auto">
                  Your formal RFQ has been received under Reference Number:
                </p>
                <div className="inline-block px-4 py-2 bg-charcoal-100 rounded text-sm font-mono font-bold text-charcoal-900">
                  {submitSuccess}
                </div>
                <p className="text-xs text-charcoal-500">
                  Our international export merchandiser will prepare full FOB/CIF pricing, lead times, and container packing specs within 1 business day.
                </p>
                <div className="pt-4 flex flex-col gap-2">
                  <Link
                    href={`/buyer/enquiries`}
                    onClick={onClose}
                    className="w-full py-2.5 bg-charcoal-900 text-white rounded font-medium text-xs hover:bg-charcoal-800 transition"
                  >
                    View in Buyer Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      setSubmitSuccess(null);
                      onClose();
                    }}
                    className="text-xs text-gold-700 hover:underline py-1 font-semibold"
                  >
                    Continue Browsing Catalogue
                  </button>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-12 h-12 rounded-full bg-champagne-100 text-gold-700 flex items-center justify-center mx-auto">
                  <Send className="w-6 h-6" />
                </div>
                <h4 className="font-serif text-lg font-bold text-charcoal-800">
                  Your quotation list is empty
                </h4>
                <p className="text-xs text-charcoal-500 max-w-xs mx-auto">
                  Browse our international collection, select color variants and size quantities, and add them to request wholesale pricing.
                </p>
                <Link
                  href="/catalogue"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs text-gold-700 hover:text-gold-800 font-semibold uppercase tracking-wider pt-2"
                >
                  Explore Catalogue <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-charcoal-500 pb-2 border-b border-charcoal-100">
                  <span>
                    {items.length} style(s) • {totalUnits} total requested pcs
                  </span>
                  <button
                    onClick={clearCart}
                    className="text-red-600 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Clear list
                  </button>
                </div>

                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${item.color}-${item.size}-${idx}`}
                      className="p-3 rounded-lg border border-charcoal-200 bg-white shadow-xs flex gap-3 relative"
                    >
                      <div className="w-16 h-20 relative bg-charcoal-100 rounded overflow-hidden flex-shrink-0">
                        {item.product.images?.[0]?.image_url ? (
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

                      <div className="flex-1 min-w-0 pr-6">
                        <h4 className="text-xs font-bold text-charcoal-900 truncate">
                          {item.product.title}
                        </h4>
                        <div className="text-[11px] font-mono text-gold-700">
                          SKU: {item.product.sku}
                        </div>
                        <div className="text-[11px] text-charcoal-600 mt-1 flex gap-2">
                          <span>Color: <strong className="text-charcoal-800">{item.color}</strong></span>
                          <span>Size: <strong className="text-charcoal-800">{item.size}</strong></span>
                        </div>

                        <div className="flex items-center gap-2 mt-2">
                          <label className="text-[10px] text-charcoal-500 font-medium uppercase">
                            Qty (pcs):
                          </label>
                          <input
                            type="number"
                            min="10"
                            step="10"
                            value={item.quantity}
                            onChange={(e) =>
                              updateQuantity(idx, parseInt(e.target.value) || 0)
                            }
                            className="w-16 px-1.5 py-0.5 text-xs border border-charcoal-300 rounded text-center font-semibold"
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(idx)}
                        className="absolute top-2 right-2 text-charcoal-400 hover:text-red-600 p-1"
                        title="Remove"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Form Inputs */}
                <div className="pt-4 border-t border-charcoal-100 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Destination Country / Port of Discharge *
                    </label>
                    <input
                      type="text"
                      required
                      value={destinationCountry}
                      onChange={(e) => setDestinationCountry(e.target.value)}
                      placeholder="e.g. Felixstowe UK, Dubai UAE, Hamburg Germany"
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Notes & Customization Requirements (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={buyerMessage}
                      onChange={(e) => setBuyerMessage(e.target.value)}
                      placeholder="e.g. Requesting custom inner woven labels, FOB Mumbai quote, target shipping date."
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none resize-none"
                    />
                  </div>

                  {!isApprovedBuyer && (
                    <div className="p-3 bg-amber-50 rounded border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                      <div>
                        <strong>Notice:</strong> Your wholesale account must be verified before official export contracts can be finalized. You can also send this quotation draft directly to our export team on WhatsApp!
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Footer actions */}
          {items.length > 0 && !submitSuccess && (
            <div className="p-5 border-t border-charcoal-100 bg-champagne-50/30 space-y-2">
              <button
                onClick={handleSubmitRfq}
                disabled={isSubmitting}
                className="w-full py-3 bg-charcoal-900 hover:bg-charcoal-800 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-sm"
              >
                {isSubmitting ? 'Submitting Formal RFQ...' : 'Submit Formal Wholesale RFQ'}
              </button>

              <a
                href={generateWhatsAppLink(destinationCountry)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                Quick Quote via WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
