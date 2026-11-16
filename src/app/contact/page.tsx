'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, CheckCircle, Clock, Globe } from 'lucide-react';

export default function ContactPage() {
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
    setSubmitted(true);
  };

  const getDirectWhatsAppLink = () => {
    const text = `Hello iQueen Lifestyle Export Desk. I would like to inquire about your Western wear manufacturing capacity and schedule an export quotation consultation.`;
    return `https://wa.me/919820012345?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Header */}
      <section className="bg-charcoal-950 text-white py-16 border-b border-charcoal-800 text-center space-y-3">
        <span className="text-[10px] font-bold tracking-widest3 uppercase text-gold-400">
          International Trade Desk
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold">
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
                Mumbai Export Facility
              </h2>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Direct factory inspections and client sample showroom appointments can be scheduled Monday through Saturday.
              </p>
            </div>

            <div className="space-y-4 text-xs text-charcoal-700">
              <div className="p-4 rounded-lg bg-champagne-50/50 border border-charcoal-200 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-charcoal-900 font-semibold mb-0.5">Factory & Export Office:</strong>
                  Plot 42, Apparel Export Zone, Phase II, SEEPZ Complex, Andheri East, Mumbai - 400096, Maharashtra, India.
                </div>
              </div>

              <div className="p-4 rounded-lg bg-champagne-50/50 border border-charcoal-200 flex items-start gap-3">
                <Mail className="w-5 h-5 text-gold-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-charcoal-900 font-semibold mb-0.5">Wholesale Procurement Email:</strong>
                  wholesale@iqueenlifestyle.com / export@iqueenlifestyle.com
                </div>
              </div>

              <div className="p-4 rounded-lg bg-champagne-50/50 border border-charcoal-200 flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-charcoal-900 font-semibold mb-0.5">Direct Desk & WhatsApp:</strong>
                  +91 98200 12345 (GMT +5:30)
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

            <div className="pt-2">
              <a
                href={getDirectWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs tracking-wider uppercase rounded transition flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                Direct WhatsApp Export Inquiry
              </a>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7 bg-white p-8 rounded-xl border border-charcoal-200 shadow-luxury">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-charcoal-900">
                  Inquiry Dispatched Successfully
                </h3>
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
                  <h3 className="font-serif text-2xl font-bold text-charcoal-900">
                    Submit Wholesale Consultation Request
                  </h3>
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
                    Garment Categories of Interest & Customization Requirements *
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
    </div>
  );
}
