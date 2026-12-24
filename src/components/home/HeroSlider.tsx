'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { HeroSlide } from '@/types/database';
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroSliderProps {
  slides: HeroSlide[];
  autoplayIntervalSeconds: number;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({
  slides,
  autoplayIntervalSeconds,
}) => {
  const safeSlides = slides.length > 0 ? slides : [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const totalSlides = safeSlides.length;

  useEffect(() => {
    if (currentIndex >= totalSlides && totalSlides > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, totalSlides]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const goToNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Single controlled autoplay timer
  useEffect(() => {
    if (totalSlides <= 1 || isHovered || prefersReducedMotion) return;
    const ms = Math.max(2000, Math.min(30000, (autoplayIntervalSeconds || 5) * 1000));
    const timer = window.setInterval(goToNext, ms);
    return () => window.clearInterval(timer);
  }, [totalSlides, isHovered, prefersReducedMotion, autoplayIntervalSeconds, goToNext, currentIndex]);

  if (totalSlides === 0) return null;

  const activeSlide = safeSlides[currentIndex] || safeSlides[0];
  const isExternalUrl = (url: string) => /^https?:\/\//i.test(url);

  const renderHeading = (headingText: string) => {
    if (!headingText) return null;
    // Preserve classic two-line gold accent look for the default headline or multi-sentence headings
    const splitMarker = 'Fashion Beyond Borders.';
    if (headingText.includes(splitMarker)) {
      const lead = headingText.replace(splitMarker, '').trim();
      return (
        <h2 className="font-serif text-3xl sm:text-4xl md:text-[42px] lg:text-5xl xl:text-6xl font-bold tracking-tight text-white leading-[1.08]">
          {lead} <br />
          <span className="italic font-light text-[#DBC187]">{splitMarker}</span>
        </h2>
      );
    }

    return (
      <h2 className="font-serif text-3xl sm:text-4xl md:text-[42px] lg:text-5xl xl:text-6xl font-bold tracking-tight text-white leading-[1.08]">
        {headingText}
      </h2>
    );
  };

  const renderCtaLink = (
    text: string,
    url: string,
    variant: 'primary' | 'secondary'
  ) => {
    if (!text || !url) return null;
    const classes =
      variant === 'primary'
        ? 'w-full sm:w-auto px-6 lg:px-7 py-3.5 bg-[#C5A059] hover:bg-[#84652A] text-[#0A0A0A] hover:text-white font-semibold text-xs uppercase tracking-widest rounded-full transition shadow-lg flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap'
        : 'w-full sm:w-auto px-6 lg:px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white font-medium text-xs uppercase tracking-widest rounded-full border border-white/25 transition backdrop-blur-sm flex items-center justify-center gap-1.5 whitespace-nowrap';

    const content = (
      <>
        <span>{text}</span>
        {variant === 'primary' && <ArrowRight className="w-4 h-4" />}
      </>
    );

    if (isExternalUrl(url)) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className={classes}>
          {content}
        </a>
      );
    }
    return (
      <Link href={url} className={classes}>
        {content}
      </Link>
    );
  };

  return (
    <section
      aria-label="Homepage Campaign Showcase"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="hero-fullscreen relative w-full flex flex-col md:flex-row md:items-center bg-[#0A0A0A] overflow-hidden text-white select-none"
    >
      {/* Mobile Visual Stage (< 768px) */}
      <div className="hero-mobile-visual md:hidden relative w-full shrink-0 overflow-hidden bg-[#0A0A0A]">
        {safeSlides.map((slide, idx) => {
          const isCurrent = idx === currentIndex;
          const mobileSrc = slide.mobile_image_url?.trim() || slide.image_url;
          return (
            <img
              key={`mob-${slide.id}`}
              src={mobileSrc}
              alt={slide.heading || `iQueen Lifestyle Campaign Slide ${idx + 1}`}
              loading={idx === 0 ? 'eager' : 'lazy'}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              decoding="sync"
              className={`absolute inset-0 w-full h-full object-cover object-[50%_12%] transition-opacity duration-700 ease-out ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          );
        })}

        {/* Mobile Top & Bottom Gradients */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0A0A0A]/55 via-[#0A0A0A]/20 to-transparent z-20 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/65 to-transparent z-20 pointer-events-none" />

        {/* Mobile Compact Arrows */}
        {totalSlides > 1 && (
          <>
            <button
              type="button"
              onClick={goToPrev}
              aria-label="Previous slide"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-[#111111]/55 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next slide"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-[#111111]/55 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Tablet / Laptop / Desktop Full-Bleed Slides (768px+) */}
      <div className="hidden md:block absolute inset-0 z-0">
        {safeSlides.map((slide, idx) => {
          const isCurrent = idx === currentIndex;
          const isDefaultCampaign = slide.image_url === '/hero-campaign.webp';
          return (
            <div
              key={`desk-${slide.id}`}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {isDefaultCampaign ? (
                <picture className="block w-full h-full">
                  <source
                    media="(min-width: 1024px)"
                    srcSet="/hero-campaign.webp"
                    type="image/webp"
                  />
                  <img
                    src="/hero-campaign-tablet.webp"
                    alt={slide.heading || 'iQueen Lifestyle Haute Couture Western Wear Collection'}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    decoding="sync"
                    className="w-full h-full object-cover object-[85%_12%] lg:object-[72%_16%] xl:object-[center_14%]"
                  />
                </picture>
              ) : (
                <img
                  src={slide.image_url}
                  alt={slide.heading || `iQueen Lifestyle Campaign Slide ${idx + 1}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  decoding="sync"
                  className="w-full h-full object-cover object-[75%_15%]"
                />
              )}
            </div>
          );
        })}

        {/* Editorial Scrims for Readability */}
        <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#0A0A0A]/90 via-[#111111]/60 md:via-[#111111]/52 lg:via-[#111111]/38 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-28 z-20 bg-gradient-to-b from-[#0A0A0A]/40 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-24 z-20 bg-gradient-to-t from-[#0A0A0A]/75 via-[#0A0A0A]/25 to-transparent pointer-events-none" />
      </div>

      {/* Foreground Slide Content */}
      <div className="relative z-30 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 md:flex-initial flex items-center">
        <div className="w-full max-w-xl md:max-w-[390px] lg:max-w-[500px] xl:max-w-[560px] text-left space-y-3.5 sm:space-y-5 -mt-4 md:mt-0 pb-10 pt-1 md:pt-24 md:pb-14 lg:pt-28 lg:pb-16">
          <h1 className="text-[10px] sm:text-xs font-bold tracking-[0.22em] uppercase text-[#DBC187]">
            Women&apos;s Western Wear Manufacturer &amp; International Exporter
          </h1>
          {renderHeading(activeSlide.heading)}

          {activeSlide.subtitle && (
            <p className="max-w-lg text-xs sm:text-sm lg:text-[15px] text-white/85 font-light leading-relaxed">
              {activeSlide.subtitle}
            </p>
          )}

          {(activeSlide.cta_text || activeSlide.secondary_cta_text) && (
            <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3 sm:gap-3.5 w-full sm:w-auto">
              {renderCtaLink(activeSlide.cta_text, activeSlide.cta_url, 'primary')}
              {renderCtaLink(
                activeSlide.secondary_cta_text || '',
                activeSlide.secondary_cta_url || '',
                'secondary'
              )}
            </div>
          )}

          <div className="pt-2 sm:pt-3 flex flex-wrap items-center justify-start gap-x-5 gap-y-2 text-[11px] sm:text-xs text-white/80">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
              <span>100 Pcs Combined Cart MOQ</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
              <span>Direct Factory Pricing</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
              <span>Worldwide FOB/CIF Dispatch</span>
            </span>
          </div>
        </div>
      </div>

      {/* Desktop / Tablet Navigation Arrows */}
      {totalSlides > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous hero slide"
            className="hidden md:flex absolute left-4 xl:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-[#111111]/45 hover:bg-[#111111]/80 backdrop-blur-md border border-white/20 hover:border-[#C5A059]/60 text-white hover:text-[#C5A059] items-center justify-center transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={goToNext}
            aria-label="Next hero slide"
            className="hidden md:flex absolute right-4 xl:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-[#111111]/45 hover:bg-[#111111]/80 backdrop-blur-md border border-white/20 hover:border-[#C5A059]/60 text-white hover:text-[#C5A059] items-center justify-center transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Pagination Indicators + Slide Counter */}
      {totalSlides > 1 && (
        <div className="absolute bottom-3 md:bottom-6 inset-x-0 z-30 px-4 sm:px-6 lg:px-8 pointer-events-none">
          <div className="max-w-7xl mx-auto flex items-center justify-between md:justify-start gap-4">
            <div
              role="tablist"
              aria-label="Hero slide pagination"
              className="pointer-events-auto flex items-center gap-2 bg-[#111111]/55 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15"
            >
              {safeSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === currentIndex}
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentIndex
                      ? 'w-7 bg-[#C5A059]'
                      : 'w-2 bg-white/40 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>

            <span className="text-[11px] font-mono tracking-widest text-white/75 bg-[#111111]/45 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/10">
              {String(currentIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
