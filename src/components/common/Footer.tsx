import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { AdminSettings, ProductCategory } from '../../types';
import { DINDIGUL_BRANCHES, formatTelLink, formatWhatsAppNumber } from '../../config/businessConfig';
import { BrandLogo } from './BrandLogo';
import {
  Phone,
  MessageSquare,
  MapPin,
  Star,
  ExternalLink,
} from 'lucide-react';
import { PolicyType } from './PolicyModals';

interface FooterProps {
  settings: AdminSettings;
  setActivePage: (page: string) => void;
  onSelectCategory?: (category: ProductCategory | 'all') => void;
  onOpenPolicy: (policy: PolicyType) => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  setActivePage,
  onSelectCategory,
  onOpenPolicy,
}) => {
  const { t, isTamil } = useLanguage();

  return (
    <footer className="bg-brand-navyDark text-brand-aqua/80 border-t border-brand-navyLight text-xs font-body">
      {/* Direct Inquiry Strip */}
      <div className="bg-brand-navy border-b border-brand-navyLight py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <div className="type-label text-brand-aqua uppercase">
              {isTamil ? 'நேரடி தொடர்பு' : 'Direct Yard Support'}
            </div>
            <h3 className="type-subheading text-white">
              {isTamil ? 'உங்கள் கட்டுமான தேவைகளுக்கு அழைக்கவும்' : 'Need sizing guidance or a bulk precast quote?'}
            </h3>
            <p className="text-brand-aqua/75 type-body">
              {settings.addressDisplay} — PIN {settings.pincode}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-heading">
            <a
              href={formatTelLink(settings.phonePrimary)}
              className="min-h-[42px] px-5 py-2.5 rounded bg-brand-teal hover:bg-brand-tealDark text-white type-btn flex items-center gap-2 transition-colors tabular-nums whitespace-nowrap"
            >
              <Phone className="w-4 h-4" />
              <span>{t.callNow}: {settings.phonePrimary}</span>
            </a>

            <a
              href={`https://wa.me/${formatWhatsAppNumber(settings.whatsappNumber)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-5 py-2.5 rounded border border-brand-aqua/35 hover:border-brand-aqua text-white type-btn flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4 text-brand-aqua" />
              <span>{t.whatsappUs}</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setActivePage('products');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-h-[42px] px-5 py-2.5 rounded bg-white hover:bg-brand-grey text-brand-navy type-btn transition-colors whitespace-nowrap"
            >
              {t.orderNow}
            </button>
          </div>
        </div>
      </div>

      {/* Main Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Info */}
          <div className="space-y-4 lg:col-span-3">
            <BrandLogo theme="dark" size="md" showTamil={true} />
            <p className="text-brand-aqua/75 text-sm leading-relaxed max-w-sm">
              {t.subTagline}
            </p>
            <a
              href={settings.googleBusinessUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-brand-aqua hover:text-white transition-colors"
            >
              <Star className="w-4 h-4 text-brand-teal fill-brand-teal" />
              <span className="font-semibold font-heading">{t.googleRatingText}</span>
              <span className="text-brand-aqua/60">
                ({settings.googleReviewCount}+ {isTamil ? 'மதிப்புரைகள்' : 'reviews'})
              </span>
              <ExternalLink className="w-3 h-3 text-brand-aqua/60" />
            </a>
          </div>

          {/* Navigation */}
          <div className="space-y-3.5 lg:col-span-2">
            <h4 className="text-xs font-heading font-semibold text-white uppercase tracking-wider">
              {isTamil ? 'பக்கங்கள்' : 'Navigation'}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { id: 'home', label: t.navHome },
                { id: 'products', label: t.navProducts },
                { id: 'branches', label: isTamil ? 'எங்கள் கிளைகள்' : 'Our Yards' },
                { id: 'track', label: t.navTrackOrder },
                { id: 'about', label: t.navAbout },
                { id: 'contact', label: t.navContact },
                { id: 'admin', label: t.navAdmin },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage(item.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-brand-aqua/70 hover:text-white transition-colors text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Categories */}
          <div className="space-y-3.5 lg:col-span-2">
            <h4 className="text-xs font-heading font-semibold text-white uppercase tracking-wider">
              {isTamil ? 'தயாரிப்பு பிரிவுகள்' : 'Categories'}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  { id: 'cement-rings', en: 'Cement Rings', ta: 'சிமெண்ட் உறைகள்' },
                  { id: 'rcc-rings', en: 'RCC Rings', ta: 'RCC வளையங்கள்' },
                  { id: 'precast-products', en: 'Fencing & Slabs', ta: 'வேலி & மூடிகள்' },
                  { id: 'drainage-civil', en: 'U-Drains & Covers', ta: 'வடிகால் & மேன்ஹோல்' },
                  { id: 'concrete-products', en: 'Kerb Stones', ta: 'கர்ப் கற்கள்' },
                  { id: 'other-cement', en: 'Custom Precast', ta: 'தனிப்பயன் வேலைகள்' },
                ] as const
              ).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectCategory) {
                        onSelectCategory(cat.id);
                      } else {
                        setActivePage('products');
                      }
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-brand-aqua/70 hover:text-white transition-colors text-left"
                  >
                    {isTamil ? cat.ta : cat.en}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Dindigul Yards */}
          <div className="space-y-3.5 lg:col-span-3">
            <h4 className="text-xs font-heading font-semibold text-white uppercase tracking-wider">
              {isTamil ? 'திண்டுக்கல் கிளைகள்' : 'Dindigul Yards'}
            </h4>
            <div className="space-y-3.5">
              {DINDIGUL_BRANCHES.map((branch) => (
                <div key={branch.id} className="pb-3 border-b border-brand-navyLight last:border-b-0 last:pb-0 space-y-1">
                  <div className="font-heading font-semibold text-white text-xs flex items-center justify-between gap-2">
                    <span>{isTamil ? branch.nameTamil : branch.name}</span>
                    {branch.isMainBranch && (
                      <span className="text-[10px] text-brand-aqua font-semibold uppercase tracking-wider flex-shrink-0">
                        {isTamil ? 'தலைமையகம்' : 'HQ'}
                      </span>
                    )}
                  </div>
                  <div className="text-brand-aqua/70 text-xs leading-relaxed">
                    {isTamil && branch.addressTamil ? branch.addressTamil : branch.address}
                  </div>
                  <a
                    href={formatTelLink(branch.phone)}
                    className="inline-block text-brand-aqua hover:text-white hover:underline font-medium text-xs tabular-nums"
                  >
                    {isTamil ? 'தொலைபேசி:' : 'Ph:'} {branch.phone}
                  </a>
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  setActivePage('branches');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-brand-aqua hover:text-white transition-colors pt-1"
              >
                <MapPin className="w-3.5 h-3.5 text-brand-teal" />
                <span>{isTamil ? 'அனைத்து கிளைகளையும் பார்க்க' : 'View Yard Maps & Hours →'}</span>
              </button>
            </div>
          </div>

          {/* Policies */}
          <div className="space-y-3.5 lg:col-span-2">
            <h4 className="text-xs font-heading font-semibold text-white uppercase tracking-wider">
              {isTamil ? 'விதிமுறைகள்' : 'Policies'}
            </h4>
            <ul className="space-y-2.5 text-sm text-brand-aqua/70">
              <li>
                <button type="button" onClick={() => onOpenPolicy('privacy')} className="hover:text-white transition-colors text-left">
                  {t.privacyPolicy}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('terms')} className="hover:text-white transition-colors text-left">
                  {t.termsOfService}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('delivery')} className="hover:text-white transition-colors text-left">
                  {t.deliveryPolicy}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy('cancellation')} className="hover:text-white transition-colors text-left">
                  {t.cancellationPolicy}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-brand-navyLight flex flex-col sm:flex-row items-center justify-between gap-4 text-brand-aqua/60 text-xs">
          <div>
            © {new Date().getFullYear()} {settings.businessName} ({settings.businessNameTamil}). {t.allRightsReserved}
          </div>
          <div className="text-brand-aqua/75 font-medium">
            {t.poweredBy}
          </div>
        </div>
      </div>
    </footer>
  );
};
