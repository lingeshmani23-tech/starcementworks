import React from 'react';
import { ProductCategory } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../common/SafeImage';
import { ArrowRight } from 'lucide-react';

interface CategoryGridProps {
  onSelectCategory: (category: ProductCategory) => void;
}

const CATEGORIES: {
  id: ProductCategory;
  index: string;
  titleEn: string;
  titleTa: string;
  descEn: string;
  descTa: string;
  imageUrl: string;
}[] = [
  {
    id: 'cement-rings',
    index: '01',
    titleEn: 'Precast Cement Rings',
    titleTa: 'சிமெண்ட் உறை / வளையங்கள்',
    descEn:
      'Well lining, septic tank, and drainage precast rings available from 2.5 ft to 5 ft diameters.',
    descTa:
      'கிணறு, செப்டிக் டேங்க் மற்றும் வடிகால் பயன்பாட்டிற்கான 2.5 முதல் 5 அடி உறைகள்.',
    imageUrl: '/images/cement-rings.jpg',
  },
  {
    id: 'rcc-rings',
    index: '02',
    titleEn: 'RCC Concrete Rings',
    titleTa: 'RCC கான்கிரீட் வளையங்கள்',
    descEn:
      'TMT steel-reinforced rings engineered for deep shafts and heavy load bearing.',
    descTa:
      'அதிக சுமை தாங்கும் திறன் கொண்ட கம்பி வலுவூட்டப்பட்ட வளையங்கள்.',
    imageUrl: '/images/rcc-pipes.jpg',
  },
  {
    id: 'precast-products',
    index: '03',
    titleEn: 'Fencing Poles & Slabs',
    titleTa: 'வேலித் தூண்கள் & மூடிகள்',
    descEn:
      'Pre-moulded barbed-wire fencing posts and reinforced inspection cover slabs.',
    descTa:
      'முட்கம்பி வேலித் தூண்கள் மற்றும் தொட்டி மூடிப் பலகைகள்.',
    imageUrl: '/images/fencing-pole.jpg',
  },
  {
    id: 'drainage-civil',
    index: '04',
    titleEn: 'U-Drains & Manholes',
    titleTa: 'வடிகால் & மேன்ஹோல் மூடிகள்',
    descEn:
      'Stormwater U-drain sections and circular or square manhole cover sets.',
    descTa:
      'U-வடிவ கால்வாய்கள் மற்றும் மேன்ஹோல் பிரேம் செட்.',
    imageUrl: '/images/manhole-cover.jpg',
  },
  {
    id: 'concrete-products',
    index: '05',
    titleEn: 'Kerb Stones & Edging',
    titleTa: 'கர்ப் கற்கள் & சாலை ஓர கற்கள்',
    descEn:
      'Chamfered concrete kerb stones for road edging and pathway partitioning.',
    descTa:
      'சாலை விளிம்புகள் மற்றும் நடைபாதைக்கான கர்ப் கற்கள்.',
    imageUrl: '/images/concrete-blocks.jpg',
  },
  {
    id: 'other-cement',
    index: '06',
    titleEn: 'Custom Precast Works',
    titleTa: 'தனிப்பயன் சிமெண்ட் வேலைகள்',
    descEn:
      'Made-to-order precast moulds and civil components built strictly to customer drawings.',
    descTa:
      'உங்கள் தேவை மற்றும் வரைபடத்திற்கு ஏற்ப செய்யப்படும் தனிப்பயன் கான்கிரீட் பொருட்கள்.',
    imageUrl: '/images/cement-bags.jpg',
  },
];

export const CategoryGrid: React.FC<CategoryGridProps> = ({ onSelectCategory }) => {
  const { t, isTamil } = useLanguage();
  const [cementRings, rccRings, fencingSlabs, drainage, kerbs, custom] = CATEGORIES;

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-brand-grey">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 lg:space-y-10">
        {/* Editorial Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3 max-w-2xl">
            <div className="type-label text-brand-teal uppercase tracking-[0.18em]">
              {isTamil ? 'தயாரிப்பு பிரிவுகள்' : 'Material Divisions'}
            </div>
            <h2 className="type-section-title text-brand-navy">
              {t.exploreCategories}
            </h2>
            <p className="type-body text-brand-slate">
              {t.exploreCategoriesSub}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectCategory('cement-rings')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-heading font-semibold text-brand-navy hover:text-brand-teal transition-colors group self-start md:self-auto"
          >
            <span>{t.viewAllProducts}</span>
            <ArrowRight className="w-4 h-4 text-brand-teal transform group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* 1. Full-Width Photographic Banner with Floating Panel (Cement Rings) */}
        <button
          type="button"
          onClick={() => onSelectCategory(cementRings.id)}
          className="group relative w-full text-left overflow-hidden rounded-sm bg-brand-navy block"
        >
          <div className="aspect-[16/9] sm:aspect-[24/9] w-full overflow-hidden">
            <SafeImage
              src={cementRings.imageUrl}
              alt={isTamil ? cementRings.titleTa : cementRings.titleEn}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#071B2B]/90 via-[#071B2B]/35 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-xl space-y-2">
              <span className="type-label text-brand-aqua uppercase tracking-[0.16em]">
                {cementRings.index} · {isTamil ? 'முதன்மைப் பிரிவு' : 'Core Line'}
              </span>
              <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white">
                {isTamil ? cementRings.titleTa : cementRings.titleEn}
              </h3>
              <p className="type-body text-brand-aqua/85">
                {isTamil ? cementRings.descTa : cementRings.descEn}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-teal text-white type-btn self-start sm:self-end group-hover:bg-brand-tealDark transition-colors">
              <span>{t.heroPrimaryCta}</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </button>

        {/* 2. Split-Screen Editorial Pair (RCC Rings & Fencing Poles) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Tall Offset Card */}
          <button
            type="button"
            onClick={() => onSelectCategory(rccRings.id)}
            className="group lg:col-span-7 text-left bg-white rounded-sm overflow-hidden shadow-card flex flex-col justify-between"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-brand-navy/10">
              <SafeImage
                src={rccRings.imageUrl}
                alt={isTamil ? rccRings.titleTa : rccRings.titleEn}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
            <div className="p-7 sm:p-9 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="type-label text-brand-teal">
                  {rccRings.index} · {isTamil ? 'வலுவூட்டப்பட்ட கான்கிரீட்' : 'Heavy Structural'}
                </div>
                <h3 className="type-subheading text-brand-navy font-heading font-bold group-hover:text-brand-teal transition-colors">
                  {isTamil ? rccRings.titleTa : rccRings.titleEn}
                </h3>
                <p className="type-body text-brand-slate">
                  {isTamil ? rccRings.descTa : rccRings.descEn}
                </p>
              </div>
              <div className="pt-4 inline-flex items-center gap-2 text-xs font-heading font-semibold text-brand-navy group-hover:text-brand-teal">
                <span>{isTamil ? 'விவரம் பார்க்க' : 'View Details'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </button>

          {/* Right Vertical Floating Panel Card */}
          <button
            type="button"
            onClick={() => onSelectCategory(fencingSlabs.id)}
            className="group lg:col-span-5 text-left bg-brand-aquaTint rounded-sm p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-white">
              <SafeImage
                src={fencingSlabs.imageUrl}
                alt={isTamil ? fencingSlabs.titleTa : fencingSlabs.titleEn}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
            <div className="bg-white p-6 rounded-sm shadow-card space-y-2.5">
              <div className="type-label text-brand-teal">
                {fencingSlabs.index} · {isTamil ? 'எல்லை & மூடிகள்' : 'Boundary & Covers'}
              </div>
              <h3 className="type-product-title text-brand-navy font-heading font-bold group-hover:text-brand-teal transition-colors">
                {isTamil ? fencingSlabs.titleTa : fencingSlabs.titleEn}
              </h3>
              <p className="type-body text-brand-slate">
                {isTamil ? fencingSlabs.descTa : fencingSlabs.descEn}
              </p>
            </div>
          </button>
        </div>

        {/* 3. Asymmetric Civil Drainage + Kerb Stones + Custom Works Band */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-stretch">
          {[drainage, kerbs].map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className="group lg:col-span-4 text-left bg-white rounded-sm overflow-hidden shadow-card flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-brand-navy/10">
                <SafeImage
                  src={cat.imageUrl}
                  alt={isTamil ? cat.titleTa : cat.titleEn}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <span className="type-label text-brand-teal">{cat.index}</span>
                  <h3 className="type-product-title text-brand-navy font-heading font-bold group-hover:text-brand-teal transition-colors">
                    {isTamil ? cat.titleTa : cat.titleEn}
                  </h3>
                  <p className="type-body text-brand-slate">
                    {isTamil ? cat.descTa : cat.descEn}
                  </p>
                </div>
                <span className="pt-3 inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-brand-teal">
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}

          {/* Deep Navy Custom Precast Panel */}
          <button
            type="button"
            onClick={() => onSelectCategory(custom.id)}
            className="group md:col-span-2 lg:col-span-4 text-left bg-brand-navy text-white rounded-sm p-7 sm:p-8 flex flex-col justify-between gap-6 hover:bg-brand-navyLight transition-colors"
          >
            <div className="space-y-3">
              <div className="type-label text-brand-aqua uppercase tracking-[0.16em]">
                {custom.index} · {isTamil ? 'சிறப்புத் தயாரிப்பு' : 'Made to Order'}
              </div>
              <h3 className="type-subheading text-white font-heading font-bold">
                {isTamil ? custom.titleTa : custom.titleEn}
              </h3>
              <p className="type-body text-brand-aqua/80">
                {isTamil ? custom.descTa : custom.descEn}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-teal text-white type-btn self-start group-hover:bg-brand-tealDark transition-colors">
              <span>{t.requestBestPrice}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};
