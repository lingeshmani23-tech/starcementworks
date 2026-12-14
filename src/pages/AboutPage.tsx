import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { AdminSettings } from '../types';
import { SafeImage } from '../components/common/SafeImage';
import { ShieldCheck, ArrowRight, Truck } from 'lucide-react';

interface AboutPageProps {
  settings: AdminSettings;
  onNavigateToProducts: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  settings,
  onNavigateToProducts,
}) => {
  const { t, isTamil } = useLanguage();

  return (
    <div className="bg-brand-grey min-h-full font-body">
      {/* Dark Navy Header */}
      <div className="bg-brand-navy text-white border-b border-brand-navyLight">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-3">
          <div className="type-label text-brand-aqua uppercase">
            {isTamil ? 'எங்கள் வணிக சுயவிவரம்' : 'Business Profile'}
          </div>
          <h1 className="type-section-title text-white">
            {t.aboutTitle}
          </h1>
          <p className="text-brand-aqua/80 type-body-lg max-w-3xl">
            {t.aboutContent}
          </p>
        </div>
      </div>

      {/* Main Split */}
      <div className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="rounded overflow-hidden bg-white border border-brand-greyBorder">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <SafeImage
                  src="/images/cement-rings.jpg"
                  fallbackSrc="/images/hero-construction.jpg"
                  alt="Star Cement Works Dindigul Precast Yard"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 bg-brand-navy text-white flex items-center justify-between gap-4 border-t border-brand-navyLight">
                <div>
                  <div className="text-[11px] font-heading font-semibold text-brand-aqua uppercase tracking-wider">
                    {isTamil ? 'தயாரிப்பு தளம்' : 'Manufacturing Yard'}
                  </div>
                  <div className="text-sm font-heading font-bold text-white">{settings.addressDisplay}</div>
                  <div className="text-xs text-brand-aqua/70">PIN: {settings.pincode}</div>
                </div>
                <span className="text-xs text-brand-aqua font-heading font-semibold tabular-nums">
                  {settings.googleRating} ★ ({settings.googleReviewCount}+)
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <h2 className="type-section-title text-brand-navy">
                {isTamil ? 'திண்டுக்கல்லில் நம்பகமான சேவை' : 'Quality Precast Concrete Products in Dindigul'}
              </h2>
              <div className="w-12 h-[2px] bg-brand-teal" />
            </div>

            <p className="text-brand-slate type-body max-w-prose">
              {isTamil
                ? 'ஸ்டார் சிமெண்ட் ஒர்க்ஸ் திண்டுக்கல் மற்றும் அதனைச் சுற்றியுள்ள பகுதிகளில் உள்ள கட்டுமான ஒப்பந்ததாரர்கள், கட்டிட பொறியாளர்கள் மற்றும் பொதுமக்களுக்கு தரமான ப்ரீகாஸ்ட் சிமெண்ட் பொருட்களை வழங்கி வருகிறது.'
                : 'Star Cement Works manufactures and supplies heavy-duty precast cement rings, well liners, septic tank sets, inspection cover slabs, concrete fencing posts, and drainage channel units.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-heading font-bold text-brand-navy pt-1">
              <div className="p-4 rounded bg-white border border-brand-greyBorder flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-brand-teal flex-shrink-0" />
                <span>{isTamil ? 'தரமான சிமெண்ட் கலவை' : 'Vibrated Concrete Mix'}</span>
              </div>

              <div className="p-4 rounded bg-white border border-brand-greyBorder flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-brand-teal flex-shrink-0" />
                <span>{isTamil ? 'தள டெலிவரி வசதி' : 'Site Transport Assistance'}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onNavigateToProducts}
                className="px-6 py-3 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
              >
                <span>{t.exploreCategories}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
