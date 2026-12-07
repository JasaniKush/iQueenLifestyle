'use client';

import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageSquare,
  CheckCircle,
  Clock,
  Instagram,
  Facebook,
} from 'lucide-react';
import { trackWholesaleEvent } from '@/lib/analytics';

export function ContactClient() {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    country: '',
    estimatedVolume: '1,000 - 5,000 units',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    trackWholesaleEvent('contact_inquiry_submit', {
      estimated_volume: formData.estimatedVolume,
      country: formData.country,
    });
    setSubmitted(true);
  };

  const getDirectWhatsAppLink = () => {
    const text =
      'Hello iQueen Lifestyle Export Desk. I would like to inquire about your Western wear manufacturing capacity and schedule an export quotation consultation.';
    return `https://wa.me/919601193420?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-10 sm:space-y-16 pb-14 sm:pb-20">
      {/* Header */}
      <section className="bg-charcoal-950 text-white py-10 sm:py-16 border-b border-charcoal-800 text-center space-y-3 px-4">
        <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
          International Trade Desk
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold">
          Connect with Our Export Directors
        </h1>
        <p className="max-w-xl mx-auto text-xs sm:text-sm text-charcoal-300 font-light">
          Whether you are launching a new private-label collection or seeking reliable FOB/CIF manufacturing, our team is at your service.
        </p>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <span className="text-[10px] font-bold tracking-widest2 uppercase text-gold-700">
                Manufacturing Headquarters
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
                Surat Export &amp; Production Facility
              </h2>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Direct factory inspections and client sample showroom appointments can be scheduled Monday through Saturday.
              </p>
            </div>

            <div className="space-y-4 text-xs text-charcoal-700">
              <div className="p-4 rounded-lg bg-champagne-50/50 border border-charcoal-200 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-charcoal-900 font-semibold mb-0.5">Factory &amp; Export Office:</strong>
                  <a
                    href="https://maps.google.com/?q=U-+22-23,+Upper+Floor,+Kuberji+World,+Surat+-+Kadodara+Rd,+Saroli,+Surat,+Gujarat+395010"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold-700 transition block text-charcoal-800 underline underline-offset-2"
                    title="Open address in Google Maps"
                  >
                    U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli, Surat, Gujarat 395010
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-champagne-50/50 border border-charcoal-200 flex items-start gap-3">
                <Mail className="w-5 h-5 text-gold-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-charcoal-900 font-semibold mb-0.5">Wholesale Procurement Email:</strong>
                  <a
                    href="mailto:export@iqueenlifestyle.com"
                    className="hover:text-gold-700 transition font-mono font-medium underline underline-offset-2"
                  >
                    export@iqueenlifestyle.com
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-champagne-50/50 border border-charcoal-200 flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-charcoal-900 font-semibold mb-0.5">Direct Desk &amp; WhatsApp:</strong>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href="tel:+919601193420"
                      className="hover:text-gold-700 transition font-mono font-medium underline underline-offset-2"
                    >
                      +91 96011 93420
                    </a>
                    <span className="text-charcoal-400">•</span>
                    <a
                      href="https://wa.me/919601193420"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-700 hover:text-emerald-800 font-semibold transition underline underline-offset-2"
                    >
                      WhatsApp Direct
                    </a>
                    <span className="text-charcoal-500">(GMT +5:30)</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-champagne-50/50 border border-charcoal-200 flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-charcoal-900 font-semibold mb-0.5">Business Hours:</strong>
                  Monday – Saturday: 09:00 AM – 07:00 PM IST
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <a
                href={getDirectWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWholesaleEvent('whatsapp_contact_click', { location: 'contact_page' })}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                Direct WhatsApp Export Inquiry (+91 96011 93420)
              </a>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href="https://www.instagram.com/iqueen_lifestyle_/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 bg-champagne-50/70 hover:bg-champagne-100 border border-charcoal-200 rounded text-xs font-semibold text-charcoal-800 hover:text-gold-700 transition flex items-center justify-center gap-2"
                >
                  <Instagram className="w-4 h-4 text-gold-600" />
                  <span>Instagram</span>
                </a>
                <a
                  href="https://www.facebook.com/share/1CUZkWNRPB/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 bg-champagne-50/70 hover:bg-champagne-100 border border-charcoal-200 rounded text-xs font-semibold text-charcoal-800 hover:text-gold-700 transition flex items-center justify-center gap-2"
                >
                  <Facebook className="w-4 h-4 text-gold-600" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7 bg-white p-5 sm:p-8 rounded-xl border border-charcoal-200 shadow-luxury">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h2 className="font-serif text-2xl font-bold text-charcoal-900">
                  Inquiry Dispatched Successfully
                </h2>
                <p className="text-xs text-charcoal-600 max-w-sm mx-auto">
                  Thank you for your interest in iQueen Lifestyle. Our export merchandising team will review your requirements and respond within 24 business hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="text-xs text-gold-700 font-semibold underline pt-2"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-charcoal-900">
                    Submit Wholesale Consultation Request
                  </h2>
                  <p className="text-xs text-charcoal-500 mt-1">
                    Please provide your business and sourcing details for accurate FOB estimates.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Contact Person Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Charlotte Dubois"
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Company / Label Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="e.g. Maison Elegance Retail Ltd"
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Business Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="procurement@company.com"
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Phone / WhatsApp (with Country Code) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+33 1 23 45 67 89"
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Destination Country / Port *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      placeholder="e.g. France / Le Havre"
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                      Estimated Order Volume
                    </label>
                    <select
                      value={formData.estimatedVolume}
                      onChange={(e) => setFormData({ ...formData, estimatedVolume: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white"
                    >
                      <option value="Under 500 units">Under 500 units (Trial Run)</option>
                      <option value="500 - 1,000 units">500 – 1,000 units</option>
                      <option value="1,000 - 5,000 units">1,000 – 5,000 units</option>
                      <option value="5,000 - 20,000 units">5,000 – 20,000 units</option>
                      <option value="20,000+ units">20,000+ units (Container)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                    Garment Categories of Interest &amp; Customization Requirements *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe target styles (e.g. Satin midi dresses, linen 2-piece sets), required tech-pack developments, target delivery dates, or label customization."
                    className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-charcoal-900 hover:bg-gold-600 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-md"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Export Sourcing Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Google Maps Location Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl overflow-hidden border border-charcoal-200 shadow-luxury bg-white">
          <div className="p-5 border-b border-charcoal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-champagne-50/40">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gold-700">Official Factory &amp; Office Location</span>
              <h2 className="font-serif text-lg font-bold text-charcoal-900">iQueen Lifestyle — Kuberji World, Surat</h2>
              <p className="text-xs text-charcoal-500 mt-0.5">U- 22-23, Upper Floor, Kuberji World, Surat - Kadodara Rd, Saroli, Surat, Gujarat 395010</p>
            </div>
            <a
              href="https://maps.google.com/?q=U-+22-23,+Upper+Floor,+Kuberji+World,+Surat+-+Kadodara+Rd,+Saroli,+Surat,+Gujarat+395010"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-charcoal-900 hover:bg-gold-600 text-white rounded text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap self-start sm:self-auto cursor-pointer"
              title="Open full map in Google Maps"
            >
              <MapPin className="w-3.5 h-3.5 text-gold-400" />
              <span>Open in Google Maps</span>
            </a>
          </div>
          <div className="h-80 sm:h-96 w-full relative bg-charcoal-100">
            <iframe
              title="iQueen Lifestyle Official Business Location"
              src="https://maps.google.com/maps?q=Kuberji+World,+Surat+-+Kadodara+Rd,+Saroli,+Surat,+Gujarat+395010&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
