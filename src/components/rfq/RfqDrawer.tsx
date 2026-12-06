'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRfq } from '@/lib/rfq-context';
import { useAuth } from '@/lib/auth-context';
import { formatWholesalePrice } from '@/lib/price-utils';
import {
  X,
  Trash2,
  Send,
  MessageSquare,
  CheckCircle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Clock,
  Lock,
  Plus,
  Minus,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export const RfqDrawer: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, totalUnits, generateWhatsAppLink, moqStatus } = useRfq();
  const { user, isApprovedBuyer, isPendingBuyer, isAdmin } = useAuth();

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
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-full sm:max-w-md bg-white shadow-2xl flex flex-col border-l border-gold-200 animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-charcoal-100 bg-champagne-50/50 flex items-center justify-between shrink-0">
            <div>
              <span className="text-[10px] tracking-widest2 text-gold-700 font-bold uppercase block">
                Wholesale Enquiry Cart
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                Quotation Request ({totalUnits} pcs)
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart drawer"
              className="p-2 text-charcoal-500 hover:text-charcoal-900 rounded-full hover:bg-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {submitSuccess ? (
              <div className="text-center py-10 px-3 space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
                  Enquiry Submitted!
                </h3>
                <p className="text-xs text-charcoal-600 max-w-xs mx-auto">
                  Your formal wholesale RFQ has been received under Reference Number:
                </p>
                <div className="inline-block px-4 py-2 bg-charcoal-100 rounded text-sm font-mono font-bold text-charcoal-900">
                  {submitSuccess}
                </div>
                <p className="text-xs text-charcoal-500">
                  Our export desk will prepare full FOB/CIF pricing and dispatch timelines within 1 business day.
                </p>
                <div className="pt-4 flex flex-col gap-2">
                  <Link
                    href={`/buyer/dashboard`}
                    onClick={onClose}
                    className="w-full py-2.5 bg-charcoal-900 text-white rounded-lg font-medium text-xs hover:bg-charcoal-800 transition"
                  >
                    View in Buyer Dashboard
                  </Link>
                  <button
                    type="button"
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
              <div className="text-center py-12 sm:py-16 space-y-3">
                <div className="w-12 h-12 rounded-full bg-champagne-100 text-gold-700 flex items-center justify-center mx-auto">
                  <Send className="w-6 h-6" />
                </div>
                <h4 className="font-serif text-lg font-bold text-charcoal-800">
                  Your quotation list is empty
                </h4>
                <p className="text-xs text-charcoal-500 max-w-xs mx-auto">
                  Select styles, colors, and quantities from our catalogue to request wholesale factory pricing.
                </p>
                <div className="pt-3 flex flex-col items-center gap-2">
                  <Link
                    href="/catalogue"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-charcoal-900 text-white rounded-lg text-xs font-semibold hover:bg-gold-600 transition uppercase tracking-wider"
                  >
                    Explore Catalogue <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {isApprovedBuyer && (
                    <Link
                      href="/buyer/enquiries"
                      onClick={onClose}
                      className="text-xs text-gold-700 hover:underline font-semibold pt-1"
                    >
                      View Past RFQs &rarr;
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Live Combined Cart MOQ Progress Bar */}
                <div className="p-3.5 sm:p-4 rounded-xl border border-gold-300 bg-champagne-50/70 shadow-xs space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gold-800">
                          Wholesale MOQ: 100 Pieces Across Entire Cart
                        </span>
                        <span className="text-[9px] font-semibold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                          Mix &amp; Match
                        </span>
                      </div>
                      <h4 className={`font-serif text-sm font-bold mt-0.5 ${
                        moqStatus.isReached ? 'text-emerald-700' : 'text-charcoal-900'
                      }`}>
                        {moqStatus.title}
                      </h4>
                    </div>
                    <span className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      moqStatus.isReached
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-gold-50 text-gold-900 border border-gold-300'
                    }`}>
                      {moqStatus.percentage}% Reached
                    </span>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="w-full h-2.5 bg-charcoal-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 rounded-full ${
                        moqStatus.isReached
                          ? 'bg-emerald-600'
                          : 'bg-gradient-to-r from-gold-500 to-gold-600'
                      }`}
                      style={{ width: `${moqStatus.percentage}%` }}
                    />
                  </div>

                  <p className="text-[11px] text-charcoal-600 leading-tight">
                    {moqStatus.subtitle}
                  </p>
                  <p className="text-[10px] text-charcoal-500">
                    Order any quantity of this product and combine multiple styles in your wholesale cart to reach the 100-piece cart MOQ.
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-charcoal-500 pb-1 border-b border-charcoal-100">
                  <span>
                    {items.length} line item(s) &bull; <strong className="text-charcoal-800">{totalUnits} total pcs</strong>
                  </span>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-red-600 hover:underline flex items-center gap-1 cursor-pointer text-[11px]"
                  >
                    <Trash2 className="w-3 h-3" /> Clear list
                  </button>
                </div>

                {/* Line Items List */}
                <div className="space-y-2.5">
                  {items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${item.color}-${item.size}-${idx}`}
                      className="p-3 rounded-lg border border-charcoal-200 bg-white shadow-xs flex gap-3 relative"
                    >
                      <div className="w-14 h-18 sm:w-16 sm:h-20 relative bg-champagne-50/40 rounded overflow-hidden shrink-0 border border-charcoal-100">
                        {item.product.images?.[0]?.image_url ? (
                          <Image
                            src={item.product.images[0].image_url}
                            alt={item.product.title}
                            fill
                            sizes="70px"
                            className="object-contain p-0.5"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[9px] text-charcoal-400">
                            No Img
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 pr-6">
                        <h4 className="text-xs font-bold text-charcoal-900 truncate">
                          {item.product.title}
                        </h4>
                        <div className="text-[10px] sm:text-[11px] font-mono text-gold-700 flex flex-wrap items-center gap-2">
                          <span>SKU: {item.product.sku}</span>
                          {item.product.show_price &&
                            formatWholesalePrice(item.product.wholesale_price, item.product.price_currency) && (
                              <span className="px-1.5 py-0.2 rounded bg-champagne-50 border border-gold-200 text-charcoal-900 font-bold">
                                {formatWholesalePrice(item.product.wholesale_price, item.product.price_currency)}
                              </span>
                            )}
                        </div>
                        {item.color === 'Standard Assortment' && item.size === 'Assorted' ? (
                          <div className="text-[11px] text-charcoal-600 mt-0.5 flex flex-wrap items-center gap-1.5">
                            {item.product.category && (
                              <span className="bg-charcoal-100 text-charcoal-700 px-1.5 py-0.5 rounded font-medium">
                                {item.product.category}
                              </span>
                            )}
                            <span>Wholesale Bulk Order &bull; Customisation via WhatsApp</span>
                          </div>
                        ) : (
                          <div className="text-[11px] text-charcoal-600 mt-0.5 flex flex-wrap gap-2">
                            <span>Colour: <strong className="text-charcoal-800">{item.color}</strong></span>
                            <span>Size: <strong className="text-charcoal-800">{item.size}</strong></span>
                          </div>
                        )}

                        {/* Quantity Stepper with 44px touch targets */}
                        <div className="flex items-center gap-2 mt-2">
                          <label className="text-[10px] text-charcoal-500 font-medium uppercase">
                            Qty (pcs):
                          </label>
                          <div className="flex items-center border border-charcoal-300 rounded overflow-hidden bg-white">
                            <button
                              type="button"
                              onClick={() => updateQuantity(idx, Math.max(1, item.quantity - 1))}
                              className="w-7 h-7 flex items-center justify-center text-charcoal-600 hover:bg-charcoal-100 text-xs font-bold"
                              aria-label="Decrease quantity"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={item.quantity}
                              onChange={(e) => {
                                const val = parseInt(e.target.value);
                                updateQuantity(idx, isNaN(val) ? 1 : Math.max(1, val));
                              }}
                              className="w-12 px-1 text-center text-xs font-bold py-0.5 focus:outline-none font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => updateQuantity(idx, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center text-charcoal-600 hover:bg-charcoal-100 text-xs font-bold"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="absolute top-2 right-2 text-charcoal-400 hover:text-red-600 p-1 cursor-pointer"
                        title="Remove line item"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Form Inputs */}
                <div className="pt-3 border-t border-charcoal-100 space-y-3">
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
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Notes &amp; Customization Requirements (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={buyerMessage}
                      onChange={(e) => setBuyerMessage(e.target.value)}
                      placeholder="e.g. Inner woven labels, FOB/CIF quote, target delivery date."
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded-lg focus:border-gold-500 focus:outline-none resize-none"
                    />
                  </div>

                  {!user ? (
                    <div className="p-3 bg-champagne-50 rounded-lg border border-gold-300 text-xs text-charcoal-800 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-gold-900">
                        <Sparkles className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                        <span>Guest Enquiry Cart ({items.length} styles &bull; {totalUnits} pcs)</span>
                      </div>
                      <p className="text-[11px] text-charcoal-600 leading-relaxed">
                        All selected items and quantities are preserved. Click &quot;Proceed to Wholesale Enquiry&quot; below to register your business details and submit your formal RFQ.
                      </p>
                    </div>
                  ) : isPendingBuyer ? (
                    <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-900 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-amber-800">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Account Pending Verification</span>
                      </div>
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        Your buyer application is currently under review by our export desk. Your {items.length} style(s) ({totalUnits} pcs) are preserved and will unlock once approved.
                      </p>
                    </div>
                  ) : null}
                </div>
              </>
            )}
          </div>

          {/* Sticky Bottom Actions */}
          {items.length > 0 && !submitSuccess && (
            <div className="p-4 sm:p-5 border-t border-charcoal-100 bg-champagne-50/40 space-y-2 shrink-0">
              {!moqStatus.isReached ? (
                <div className="space-y-1.5">
                  <button
                    disabled
                    className="w-full py-3 bg-charcoal-200 text-charcoal-500 font-semibold text-xs tracking-wider uppercase rounded-lg cursor-not-allowed flex items-center justify-center gap-2 border border-charcoal-300 shadow-none"
                    title={`Wholesale minimum is 100 combined pieces across all styles. Add ${moqStatus.remaining} more pieces.`}
                  >
                    <Lock className="w-4 h-4 text-charcoal-400" />
                    <span>Proceed to Wholesale Enquiry (Need {moqStatus.remaining} More Pcs)</span>
                  </button>
                  <p className="text-[10px] text-center text-charcoal-500 font-medium">
                    Cart total: <strong className="text-charcoal-800">{totalUnits} / 100 pcs</strong>. Add {moqStatus.remaining} more piece(s) across any styles or colours to unlock RFQ submission.
                  </p>
                </div>
              ) : !user ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push('/register?from=enquiry');
                  }}
                  className="w-full py-3.5 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95"
                >
                  <span>Proceed to Wholesale Enquiry</span>
                  <ArrowRight className="w-4 h-4 text-gold-300" />
                </button>
              ) : isPendingBuyer ? (
                <Link
                  href="/buyer/pending"
                  onClick={onClose}
                  className="w-full py-3.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm text-center cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-amber-700" />
                  <span>Verification Pending &mdash; Check Status</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitRfq}
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-charcoal-900 hover:bg-charcoal-800 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95"
                >
                  {isSubmitting ? 'Submitting Formal RFQ...' : 'Submit Formal Wholesale RFQ'}
                </button>
              )}

              <a
                href={generateWhatsAppLink(destinationCountry)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs tracking-wider uppercase rounded-lg transition flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Quick Quote via WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
