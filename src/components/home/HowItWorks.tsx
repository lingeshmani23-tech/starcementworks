import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ShoppingCart, MapPin, MessageSquare, Truck } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const { t, isTamil } = useLanguage();

  const steps = [
    {
      icon: ShoppingCart,
      num: '01',
      title: t.step1Title.replace(/^\d+\.\s*/, ''),
      desc: t.step1Desc,
    },
    {
      icon: MapPin,
      num: '02',
      title: t.step2Title.replace(/^\d+\.\s*/, ''),
      desc: t.step2Desc,
    },
    {
      icon: MessageSquare,
      num: '03',
      title: t.step3Title.replace(/^\d+\.\s*/, ''),
      desc: t.step3Desc,
    },
    {
      icon: Truck,
      num: '04',
      title: t.step4Title.replace(/^\d+\.\s*/, ''),
      desc: t.step4Desc,
    },
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-brand-navy text-white border-b border-brand-navyLight">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 space-y-2.5">
          <div className="type-label text-brand-aqua uppercase">
            {isTamil ? 'எளிய வழிமுறை' : 'Procurement Workflow'}
          </div>
          <h2 className="type-section-title text-white">
            {t.howItWorksTitle}
          </h2>
          <p className="type-body-lg text-brand-aqua/75">
            {t.howItWorksSub}
          </p>
        </div>

        {/* 4-Column Structural Specification Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-brand-navyLight">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="pt-8 pb-6 sm:pr-6 lg:px-6 first:lg:pl-0 last:lg:pr-0 border-b lg:border-b-0 lg:border-r last:border-b-0 last:lg:border-r-0 border-brand-navyLight space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl font-semibold text-brand-aqua/45">
                    {step.num}
                  </span>
                  <Icon className="w-5 h-5 text-brand-teal" />
                </div>

                <div className="space-y-2">
                  <h3 className="type-product-title text-white">
                    {step.title}
                  </h3>
                  <p className="type-body text-brand-aqua/75">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
