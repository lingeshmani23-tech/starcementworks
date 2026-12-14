import React, { useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { DINDIGUL_BRANCHES } from '../../config/businessConfig';
import { Branch } from '../../types';
import {
  X,
  MapPin,
  Clock,
  Phone,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';

interface BranchSelectionModalProps {
  onBranchSelected?: (branch: Branch) => void;
}

export const BranchSelectionModal: React.FC<BranchSelectionModalProps> = ({
  onBranchSelected,
}) => {
  const { isBranchModalOpen, closeBranchModal, selectedBranch, setSelectedBranch } = useCart();
  const { isTamil } = useLanguage();

  useEffect(() => {
    if (!isBranchModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBranchModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBranchModalOpen, closeBranchModal]);

  if (!isBranchModalOpen) return null;

  const handleSelect = (branch: Branch) => {
    setSelectedBranch(branch);
    if (onBranchSelected) {
      onBranchSelected(branch);
    }
    closeBranchModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navyDark/75 animate-fade-in font-body"
      role="dialog"
      aria-modal="true"
      aria-label="Select Dindigul Branch"
      onClick={closeBranchModal}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-brand-greyBorder rounded-lg p-6 sm:p-8 shadow-elevated space-y-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeBranchModal}
          aria-label="Close branch modal"
          className="absolute top-4 right-4 p-2 text-brand-muted hover:text-brand-navy rounded hover:bg-brand-grey transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1.5 pr-8">
          <div className="text-[11px] font-heading font-semibold text-brand-teal uppercase tracking-widest">
            {isTamil ? 'திண்டுக்கல் கிளைகள்' : 'Dindigul Yards'}
          </div>
          <h2 className="text-xl sm:text-2xl font-heading font-bold text-brand-navy">
            {isTamil ? 'உங்களுக்கு அருகில் உள்ள கிளையை தேர்வு செய்யவும்' : 'Select Your Preferred Dispatch Yard'}
          </h2>
          <p className="text-sm text-brand-muted">
            {isTamil
              ? 'உங்கள் ஆர்டர் நீங்கள் தேர்ந்தெடுக்கும் கிளையிலிருந்து நேரடியாகக் கையாளப்படும்.'
              : 'Orders and enquiries will be routed directly to your selected Dindigul location.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DINDIGUL_BRANCHES.map((branch) => {
            const isSelected = selectedBranch.id === branch.id;

            return (
              <div
                key={branch.id}
                onClick={() => handleSelect(branch)}
                className={`p-5 rounded border transition-colors cursor-pointer flex flex-col justify-between space-y-4 relative ${
                  isSelected
                    ? 'border-brand-teal bg-brand-aquaTint'
                    : 'border-brand-greyBorder bg-white hover:border-brand-navy'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-4 right-4 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-brand-teal text-white text-[10px] font-heading font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{isTamil ? 'தேர்ந்தெடுக்கப்பட்டது' : 'Selected'}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="pr-16">
                    <span className="text-[10px] font-heading font-semibold text-brand-teal uppercase tracking-wider block">
                      {branch.isMainBranch
                        ? (isTamil ? 'தலைமைக் கிளை' : 'Main Headquarters')
                        : (isTamil ? 'விற்பனைக் கிளை' : 'Commercial Yard')}
                    </span>
                    <h3 className="text-base font-heading font-bold text-brand-navy leading-snug mt-0.5">
                      {isTamil ? branch.nameTamil : branch.name}
                    </h3>
                    <p className="text-xs text-brand-muted mt-1">
                      {isTamil && branch.taglineTamil ? branch.taglineTamil : branch.tagline}
                    </p>
                  </div>

                  <div className="space-y-2 text-xs text-brand-slate pt-1">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-brand-teal flex-shrink-0 mt-0.5" />
                      <span>{isTamil && branch.addressTamil ? branch.addressTamil : branch.address}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                      <span className="font-heading font-semibold text-brand-navy tabular-nums">{branch.phone}</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <Clock className="w-3.5 h-3.5 text-brand-teal flex-shrink-0 mt-0.5" />
                      <span className="text-[11px] text-brand-muted">{branch.openingHours}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-brand-greyBorder flex items-center gap-2 font-heading">
                  <a
                    href={branch.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 py-2 px-3 rounded bg-white hover:bg-brand-grey text-brand-navy font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors border border-brand-greyBorder"
                  >
                    <MapPin className="w-3.5 h-3.5 text-brand-teal" />
                    <span>{isTamil ? 'வரைபடம்' : 'Map'}</span>
                    <ExternalLink className="w-3 h-3 text-brand-muted" />
                  </a>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(branch);
                    }}
                    className={`flex-1 py-2 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      isSelected
                        ? 'bg-brand-teal text-white'
                        : 'bg-brand-navy hover:bg-brand-teal text-white'
                    }`}
                  >
                    <span>{isTamil ? 'தேர்வு செய்க' : 'Select Yard'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
