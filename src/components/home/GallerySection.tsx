import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../common/SafeImage';

export const GallerySection: React.FC = () => {
  const { isTamil } = useLanguage();

  const photos = [
    {
      src: '/images/cement-rings.jpg',
      labelEn: 'Precast Cement Well Rings',
      labelTa: 'சிமெண்ட் கிணறு உறைகள்',
      span: 'lg:col-span-6 lg:row-span-2',
      aspect: 'aspect-[4/3] lg:aspect-auto lg:h-full min-h-[260px]',
    },
    {
      src: '/images/rcc-pipes.jpg',
      labelEn: 'Reinforced RCC Rings & Pipes',
      labelTa: 'RCC கான்கிரீட் குழாய்கள்',
      span: 'lg:col-span-3',
      aspect: 'aspect-[4/3]',
    },
    {
      src: '/images/fencing-pole.jpg',
      labelEn: 'Barbed-Wire Fencing Poles',
      labelTa: 'வேலித் தூண்கள்',
      span: 'lg:col-span-3',
      aspect: 'aspect-[4/3]',
    },
    {
      src: '/images/manhole-cover.jpg',
      labelEn: 'Inspection & Manhole Covers',
      labelTa: 'மேன்ஹோல் மூடிகள்',
      span: 'lg:col-span-3',
      aspect: 'aspect-[4/3]',
    },
    {
      src: '/images/concrete-blocks.jpg',
      labelEn: 'Road Kerb Stones & Blocks',
      labelTa: 'கர்ப் கற்கள் & பிளாக்குகள்',
      span: 'lg:col-span-3',
      aspect: 'aspect-[4/3]',
    },
    {
      src: '/images/cover-slab.jpg',
      labelEn: 'Heavy Duty Tank Cover Slabs',
      labelTa: 'தொட்டி மூடிப் பலகைகள்',
      span: 'lg:col-span-4',
      aspect: 'aspect-[16/10]',
    },
    {
      src: '/images/precast-column.jpg',
      labelEn: 'Dindigul Casting & Storage Yard',
      labelTa: 'திண்டுக்கல் தயாரிப்பு தளம்',
      span: 'lg:col-span-8',
      aspect: 'aspect-[16/10] lg:aspect-[21/9]',
    },
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-brand-grey">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="type-label text-brand-teal uppercase tracking-[0.18em]">
              {isTamil ? 'தளப் படத்தொகுப்பு' : 'From Our Dindigul Yards'}
            </div>
            <h2 className="type-section-title text-brand-navy">
              {isTamil ? 'தயாரிப்பு மற்றும் விநியோகக் காட்சிகள்' : 'Real Materials. Real Yard Operations.'}
            </h2>
          </div>
          <p className="type-body text-brand-slate max-w-md">
            {isTamil
              ? 'எங்கள் பழனி ரோடு மற்றும் நத்தம் ரோடு கிளைகளில் தயாரிக்கப்படும் சிமெண்ட் பொருட்கள்.'
              : 'Stocked rings, reinforced poles, drainage slabs, and bulk dispatch across Palani Road and Nattam Road.'}
          </p>
        </div>

        {/* Asymmetric Editorial Photo Mosaic */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
          {photos.map((item, idx) => (
            <div
              key={idx}
              className={`group relative overflow-hidden rounded-sm bg-brand-navy/10 ${item.span} ${item.aspect}`}
            >
              <SafeImage
                src={item.src}
                alt={isTamil ? item.labelTa : item.labelEn}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071B2B]/80 via-transparent to-transparent opacity-85" />
              <div className="absolute bottom-3 left-4 right-4 text-xs font-heading font-semibold text-white tracking-wide">
                {isTamil ? item.labelTa : item.labelEn}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
