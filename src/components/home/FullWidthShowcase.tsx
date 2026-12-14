import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../common/SafeImage';
import { ArrowRight, TrendingDown } from 'lucide-react';

interface FullWidthShowcaseProps {
  onExploreProducts: () => void;
  onRequestPrice: () => void;
}

export const FullWidthShowcase: React.FC<FullWidthShowcaseProps> = ({
  onExploreProducts,
  onRequestPrice,
}) => {
  const { isTamil } = useLanguage();

  return (
    <section className="relative bg-brand-navy text-white overflow-hidden">
      <div className="relative min-h-[400px] sm:min-h-[460px] flex items-center">
        <SafeImage
          src="/images/cement-bags.jpg"
          fallbackSrc="/images/hero-construction.jpg"
          alt="Cement packaging and precast production yard at Star Cement Works"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Deep Navy Overlay for Readability */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071B2B]/92 via-[#071B2B]/78 to-[#071B2B]/45"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[2px] bg-brand-teal" />
              <span className="type-label text-brand-aqua uppercase tracking-[0.18em]">
                {isTamil ? 'தயாரிப்பு & விநியோகம்' : 'Production & Yard Dispatch'}
              </span>
            </div>

            <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-white leading-[1.12] tracking-tight">
              {isTamil
                ? 'வலுவான கட்டுமானத்திற்குத் தரமான சிமெண்ட் & ப்ரீகாஸ்ட் கலவை'
                : 'Consistent Mix Ratios. Engineered for Heavy Civil Loads.'}
            </h2>

            <p className="type-body-lg text-brand-aqua/90 max-w-xl leading-relaxed">
              {isTamil
                ? 'கிணறு உறைகள் முதல் சாலை வடிகால் அமைப்புகள் வரை ஒவ்வொரு தயாரிப்பும் சரியான கலவை மற்றும் நீர்ப் பதப்படுத்துதலுடன் திண்டுக்கல் களங்களில் தயாரிக்கப்படுகின்றன.'
                : 'Every well ring, RCC pipe, and slab is cast with calibrated aggregates and water-cured at our Dindigul yards before direct site dispatch.'}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onExploreProducts}
                className="btn-teal px-7 py-3 rounded-full flex items-center gap-2 whitespace-nowrap"
              >
                <span>{isTamil ? 'பொருட்களைப் பார்க்க' : 'Explore Products'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onRequestPrice}
                className="px-6 py-3 rounded-full border border-brand-aqua/50 bg-brand-navy/50 hover:bg-brand-navy hover:border-brand-aqua text-brand-aqua hover:text-white type-btn flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <TrendingDown className="w-4 h-4 text-brand-teal" />
                <span>{isTamil ? 'மொத்த விலை கோருக' : 'Request a Price'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
