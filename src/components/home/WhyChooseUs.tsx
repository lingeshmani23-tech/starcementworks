import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../common/SafeImage';
import { ShieldCheck, MapPin, MessageSquare, Truck, Layers, PhoneCall } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const { t, isTamil } = useLanguage();

  const benefits = [
    {
      icon: ShieldCheck,
      title: t.feature1Title,
      desc: t.feature1Desc,
    },
    {
      icon: MapPin,
      title: t.feature2Title,
      desc: t.feature2Desc,
    },
    {
      icon: MessageSquare,
      title: t.feature3Title,
      desc: t.feature3Desc,
    },
    {
      icon: Truck,
      title: t.feature4Title,
      desc: t.feature4Desc,
    },
    {
      icon: Layers,
      title: t.feature5Title,
      desc: t.feature5Desc,
    },
    {
      icon: PhoneCall,
      title: isTamil ? 'நேரடி தொலைபேசி உதவி' : 'Direct Yard Consultation',
      desc: isTamil
        ? 'அளவுகள் மற்றும் தொழில்நுட்ப சந்தேகங்களுக்கு உரிமையாளருடன் நேரடியாக பேசி ஆலோசிக்கலாம்.'
        : 'Speak directly with our team for dimension advice, load-bearing selection, and prompt quotations.',
    },
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-brand-aquaTint">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top Editorial Header + Real Yard Photography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[2px] bg-brand-teal" />
              <span className="type-label text-brand-teal uppercase tracking-[0.18em]">
                {isTamil ? 'எங்கள் சிறப்புகள்' : 'Why Choose Star Cement Works'}
              </span>
            </div>
            <h2 className="type-section-title text-brand-navy">
              {t.whyChooseUsTitle}
            </h2>
            <p className="type-body-lg text-brand-slate leading-relaxed">
              {t.whyChooseUsSub}
            </p>
          </div>

          <div className="lg:col-span-7 relative">
            <div className="aspect-[16/9] w-full overflow-hidden rounded-sm shadow-elevated bg-brand-navy/10">
              <SafeImage
                src="/images/well-ring.jpg"
                fallbackSrc="/images/hero-construction.jpg"
                alt="Precast concrete well rings cured at Star Cement Works yard"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Floating Feature Highlight Card */}
            <div className="hidden sm:block sm:absolute -bottom-6 left-6 bg-brand-navy text-white px-6 py-4 rounded-sm shadow-elevated max-w-xs">
              <div className="type-label text-brand-aqua uppercase">
                {isTamil ? 'தர உத்தரவாதம்' : 'Controlled Curing'}
              </div>
              <div className="font-heading font-semibold text-sm mt-1">
                {isTamil
                  ? 'ஒவ்வொரு உற்பத்தித் தொகுப்பும் நீர்ப் பதப்படுத்தப்பட்ட பிறகே விநியோகிக்கப்படுகிறது.'
                  : 'Every batch is water-cured at our yards before site dispatch.'}
              </div>
            </div>
          </div>
        </div>

        {/* Floating Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {benefits.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white p-7 rounded-sm shadow-card hover:shadow-elevated transition-shadow space-y-3.5"
              >
                <div className="w-10 h-10 rounded-full bg-brand-aquaTint text-brand-teal flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="type-product-title text-brand-navy font-heading font-bold">
                  {item.title}
                </h3>
                <p className="type-body text-brand-slate leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
