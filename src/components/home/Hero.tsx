import React, { useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { AdminSettings } from '../../types';
import { ArrowRight, TrendingDown } from 'lucide-react';

interface HeroProps {
  settings: AdminSettings;
  onOrderNow: () => void;
  onExploreProducts: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  settings,
  onOrderNow,
  onExploreProducts,
}) => {
  const { isTamil } = useLanguage();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      video.pause();
    }
  }, []);

  return (
    <section className="relative bg-brand-navy text-white overflow-hidden border-b border-brand-navyLight">
      {/* Full-Bleed Background Manufacturing Video */}
      <div className="relative min-h-[600px] lg:min-h-[700px] flex items-center">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/images/hero-construction.jpg"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/videos/hero-manufacturing.mp4" type="video/mp4" />
        </video>

        {/* Deep Navy Directional Scrim for Crisp Text Contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071B2B]/95 via-[#071B2B]/75 to-[#071B2B]/30"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#071B2B]/80 via-transparent to-[#071B2B]/35"
          aria-hidden="true"
        />

        {/* Foreground Editorial Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-3xl space-y-8">
            <div className="type-label text-brand-aqua uppercase tracking-[0.2em] inline-flex items-center gap-3">
              <span className="w-8 h-[2px] bg-brand-teal" />
              <span>
                {isTamil
                  ? 'திண்டுக்கல் · ஸ்டார் சிமெண்ட் ஒர்க்ஸ்'
                  : 'Star Cement Works · Dindigul'}
              </span>
            </div>

            <div className="space-y-5">
              <h1 className="type-hero text-white">
                {isTamil ? (
                  <>
                    உறுதியான{' '}
                    <span className="text-brand-aqua">அடித்தளங்கள்</span>{' '}
                    நாளைய வளர்ச்சிக்காக.
                  </>
                ) : (
                  <>
                    Building Strong{' '}
                    <span className="text-brand-aqua">Foundations</span>{' '}
                    for a Better Tomorrow.
                  </>
                )}
              </h1>

              <p className="type-body-lg text-brand-aqua/90 max-w-xl">
                {isTamil
                  ? 'கிணறு உறைகள், ஆர்.சி.சி குழாய்கள், வேலித் தூண்கள் மற்றும் தரமான சிமெண்ட் கட்டுமானப் பொருட்களை நியாயமான விலையில் நேரடியாகப் பெறுங்கள்.'
                  : 'Your trusted destination for quality cement, reinforced well rings, and precast construction materials at competitive yard-direct prices.'}
              </p>
            </div>

            {/* Action Row */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onOrderNow}
                className="btn-teal min-h-[48px] px-8 py-3.5 rounded-full flex items-center gap-2.5 whitespace-nowrap"
              >
                <span>{isTamil ? 'பொருட்களைப் பார்க்க' : 'Explore Products'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreProducts}
                className="min-h-[48px] px-7 py-3.5 rounded-full border border-brand-aqua/50 bg-brand-navy/60 hover:border-brand-aqua hover:bg-brand-navy text-brand-aqua hover:text-white type-btn flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <TrendingDown className="w-4 h-4 text-brand-teal" />
                <span>{isTamil ? 'சிறந்த விலை கோருக' : 'Request a Price'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Structural Specification Ledger */}
      <div className="relative z-10 bg-brand-navyDark border-t border-brand-navyLight">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-brand-navyLight text-xs font-body">
            <div className="py-4 lg:pr-6">
              <div className="font-heading font-semibold text-white text-sm">
                {isTamil ? '2 திண்டுக்கல் கிளைகள்' : '2 Dindigul Yards'}
              </div>
              <div className="text-brand-aqua/70 mt-0.5">
                {isTamil ? 'பழனி ரோடு & நத்தம் ரோடு' : 'Palani Rd & Nattam Rd'}
              </div>
            </div>

            <div className="py-4 pl-4 lg:px-6">
              <div className="font-heading font-semibold text-white text-sm tabular-nums">
                {isTamil ? '2.5 அடி – 5 அடி' : '2.5 ft – 5 ft Rings'}
              </div>
              <div className="text-brand-aqua/70 mt-0.5">
                {isTamil ? 'நிலையான மற்றும் தனிப்பயன் அளவுகள்' : 'Standard & custom moulds'}
              </div>
            </div>

            <div className="py-4 lg:px-6">
              <div className="font-heading font-semibold text-white text-sm tabular-nums">
                {settings.googleRating}/5 ★ ({settings.googleReviewCount}+)
              </div>
              <div className="text-brand-aqua/70 mt-0.5">
                {isTamil ? 'Google வாடிக்கையாளர் மதிப்பீடு' : 'Verified Google rating'}
              </div>
            </div>

            <div className="py-4 pl-4 lg:pl-6">
              <div className="font-heading font-semibold text-white text-sm">
                {isTamil ? 'தள டெலிவரி & பிக்கப்' : 'Site Delivery & Pickup'}
              </div>
              <div className="text-brand-aqua/70 mt-0.5">
                {isTamil ? 'உடனடி வாட்ஸ்அப் உறுதி' : 'Direct WhatsApp dispatch'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
