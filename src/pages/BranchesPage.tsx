import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { DINDIGUL_BRANCHES, formatTelLink } from '../config/businessConfig';
import { Branch } from '../types';
import {
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface BranchesPageProps {
  onNavigateToProducts: () => void;
}

export const BranchesPage: React.FC<BranchesPageProps> = ({ onNavigateToProducts }) => {
  const { isTamil } = useLanguage();
  const { selectedBranch, setSelectedBranch } = useCart();

  const handleOrderFromBranch = (branch: Branch) => {
    setSelectedBranch(branch);
    onNavigateToProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-brand-grey min-h-full font-body">
      {/* Navy Banner */}
      <div className="bg-brand-navy text-white border-b border-brand-navyLight">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-3">
          <div className="type-label text-brand-aqua uppercase">
            {isTamil ? 'எங்கள் கிளைகள்' : 'Dindigul Yards'}
          </div>
          <h1 className="type-section-title text-white">
            {isTamil ? 'திண்டுக்கல் கிளைகள் & தொழிற்சாலைகள்' : 'Our Dindigul Branches & Yards'}
          </h1>
          <p className="text-brand-aqua/80 type-body-lg max-w-2xl">
            {isTamil
              ? 'திண்டுக்கல்லில் உள்ள எங்கள் 2 பிரதான கிளைகளிலிருந்து உங்கள் தேவைக்கு அருகிலுள்ள இடத்தை தேர்வு செய்து ஆர்டர் செய்யலாம்.'
              : 'Star Cement Works operates two official yards in Dindigul. Choose your preferred branch for direct site delivery or self pickup.'}
          </p>
        </div>
      </div>

      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {DINDIGUL_BRANCHES.map((branch, index) => {
            const isSelected = selectedBranch.id === branch.id;

            return (
              <div
                key={branch.id}
                className={`p-6 sm:p-8 rounded bg-white border transition-colors flex flex-col justify-between space-y-6 ${
                  isSelected
                    ? 'border-brand-teal ring-1 ring-brand-teal'
                    : 'border-brand-greyBorder hover:border-brand-navy'
                }`}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-[3px] bg-brand-navy text-brand-aqua text-[11px] font-heading font-semibold uppercase tracking-wider">
                      {isTamil
                        ? `கிளை ${index + 1} · ${branch.isMainBranch ? 'தலைமைக் கிளை' : 'விற்பனைக் கிளை'}`
                        : `Branch ${index + 1} · ${branch.isMainBranch ? 'Headquarters' : 'Commercial Yard'}`}
                    </span>
                    {isSelected && (
                      <span className="px-2.5 py-1 rounded-[3px] bg-brand-teal text-white text-[11px] font-heading font-semibold">
                        {isTamil ? 'செயலில் உள்ள கிளை' : 'Active Branch'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-xl sm:text-2xl font-heading font-bold text-brand-navy">
                      {isTamil ? branch.nameTamil : branch.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-brand-muted">
                      {isTamil && branch.taglineTamil ? branch.taglineTamil : branch.tagline}
                    </p>
                  </div>

                  <dl className="space-y-3.5 pt-4 border-t border-brand-greyBorder text-sm text-brand-slate">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-brand-teal flex-shrink-0 mt-1" />
                      <div>
                        <dt className="text-xs font-heading font-semibold text-brand-navy">
                          {isTamil ? 'தள முகவரி' : 'Yard Location'}
                        </dt>
                        <dd className="text-sm text-brand-slate">
                          {isTamil && branch.addressTamil ? branch.addressTamil : branch.address} — PIN {branch.pincode}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Phone className="w-4 h-4 text-brand-teal flex-shrink-0 mt-1" />
                      <div>
                        <dt className="text-xs font-heading font-semibold text-brand-navy">
                          {isTamil ? 'நேரடி தொலைபேசி' : 'Direct Phone'}
                        </dt>
                        <dd>
                          <a
                            href={formatTelLink(branch.phone)}
                            className="font-heading font-bold text-brand-navy hover:text-brand-teal transition-colors tabular-nums"
                          >
                            {branch.phone}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-brand-teal flex-shrink-0 mt-1" />
                      <div>
                        <dt className="text-xs font-heading font-semibold text-brand-navy">
                          {isTamil ? 'திறக்கும் நேரம்' : 'Opening Hours'}
                        </dt>
                        <dd className="text-sm text-brand-muted">{branch.openingHours}</dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="pt-4 border-t border-brand-greyBorder grid grid-cols-1 sm:grid-cols-2 gap-3 font-heading">
                  <a
                    href={branch.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-4 rounded bg-brand-grey hover:bg-brand-aquaTint text-brand-navy font-semibold text-xs flex items-center justify-center gap-2 border border-brand-greyBorder transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-brand-teal" />
                    <span>Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5 text-brand-muted" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleOrderFromBranch(branch)}
                    className="py-2.5 px-4 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>{isTamil ? 'இந்தக் கிளையில் ஆர்டர்' : 'Order from this Yard'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-6 rounded bg-white border border-brand-greyBorder flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
          <div className="flex items-start sm:items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-brand-teal flex-shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <div className="font-heading font-bold text-brand-navy text-sm">
                {isTamil ? 'ஒரே தரநிலை & நேரடி விலை' : 'Unified Standard & Factory Pricing'}
              </div>
              <div className="text-xs text-brand-muted mt-0.5">
                {isTamil
                  ? 'ஸ்டார் சிமெண்ட் ஒர்க்ஸ்-இன் இரு கிளைகளிலும் ஒரே தரமான கான்கிரீட் கலவை மற்றும் நேரடித் தொழிற்சாலை விலையே பின்பற்றப்படுகிறது.'
                  : 'Both Star Cement Works yards follow identical concrete mix specifications and direct factory pricing.'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onNavigateToProducts}
            className="px-5 py-2.5 rounded bg-brand-navy hover:bg-brand-teal text-white font-heading font-semibold text-xs whitespace-nowrap transition-colors"
          >
            {isTamil ? 'அனைத்து பொருட்களையும் பார்க்க' : 'Browse All Products'}
          </button>
        </div>
      </div>
    </div>
  );
};
