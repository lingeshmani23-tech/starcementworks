import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../common/SafeImage';
import { ArrowRight, Phone } from 'lucide-react';

interface FinalCtaSectionProps {
  onExploreProducts: () => void;
  onContactUs: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  onExploreProducts,
  onContactUs,
}) => {
  const { isTamil } = useLanguage();

  return (
    <section className="relative bg-brand-navy text-white overflow-hidden">
      <div className="relative min-h-[380px] sm:min-h-[440px] flex items-center">
        <SafeImage
          src="/images/construction-workers-hero.jpg"
          fallbackSrc="/images/cement-rings.jpg"
          alt="Construction workers pouring concrete at site"
          className="absolute inset-0 w-full h-full object-cover object-[75%_40%] sm:object-[72%_45%] lg:object-center"
        />

        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071B2B]/90 via-[#071B2B]/65 to-[#071B2B]/25"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl space-y-6">
            <div className="type-label text-brand-aqua uppercase tracking-[0.18em]">
              {isTamil ? 'ஆர்டர் & விலை விசாரணை' : 'Start Your Order'}
            </div>

            <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-white leading-[1.12] tracking-tight">
              {isTamil
                ? 'உறுதியான கட்டுமானத்தைத் தொடங்கத் தயாரா?'
                : 'Ready to Build Something Strong?'}
            </h2>

            <p className="type-body-lg text-brand-aqua/90 max-w-xl leading-relaxed">
              {isTamil
                ? 'உங்கள் கட்டுமானத் தேவைகளுக்குத் தரமான சிமெண்ட் பொருட்களைப் பார்த்து, போட்டித்தன்மையான விலையைப் பெறுங்கள்.'
                : 'Explore our construction materials and get competitive pricing for your requirements.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onExploreProducts}
                className="btn-teal px-7 py-3.5 rounded-full flex items-center gap-2 whitespace-nowrap"
              >
                <span>{isTamil ? 'பொருட்களைப் பார்க்க' : 'Explore Products'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onContactUs}
                className="px-7 py-3.5 rounded-full bg-white hover:bg-brand-aqua text-brand-navy type-btn flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-brand-teal" />
                <span>{isTamil ? 'தொடர்பு கொள்ள' : 'Contact Us'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
