import React, { useEffect } from 'react';
import { X, ShieldCheck, Truck, RefreshCw, FileText } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export type PolicyType = 'privacy' | 'terms' | 'delivery' | 'cancellation' | null;

interface PolicyModalsProps {
  activePolicy: PolicyType;
  onClose: () => void;
}

export const PolicyModals: React.FC<PolicyModalsProps> = ({ activePolicy, onClose }) => {
  const { isTamil } = useLanguage();

  useEffect(() => {
    if (!activePolicy) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePolicy, onClose]);

  if (!activePolicy) return null;

  const renderContent = () => {
    switch (activePolicy) {
      case 'privacy':
        return (
          <div>
            <div className="flex items-center gap-3 pb-4 border-b border-brand-greyBorder mb-5 text-brand-teal">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-lg font-heading font-bold text-brand-navy">
                {isTamil ? 'தனியுரிமைக் கொள்கை' : 'Privacy Policy'}
              </h3>
            </div>
            <div className="space-y-4 text-brand-slate text-sm leading-relaxed">
              <p>
                {isTamil
                  ? 'ஸ்டார் சிமெண்ட் ஒர்க்ஸ் வாடிக்கையாளர்களின் தனிப்பட்ட தகவல்களின் தனியுரிமையை மதிக்கிறது. நீங்கள் ஆர்டர் செய்யும் போது வழங்கப்படும் பெயர், தொலைபேசி எண், வாட்ஸ்அப் எண் மற்றும் டெலிவரி முகவரி ஆகியவை உங்கள் ஆர்டரை செயல்படுத்துவதற்கும் தொடர்பு கொள்வதற்கும் மட்டுமே பயன்படுத்தப்படும்.'
                  : 'Star Cement Works respects the privacy of our customers. Personal details collected during order placement (such as full name, phone number, WhatsApp number, and site delivery address) are used solely for order processing, fulfillment, and customer communication.'}
              </p>
              <p>
                {isTamil
                  ? 'நாங்கள் உங்கள் தனிப்பட்ட தகவல்களை மூன்றாம் தரப்பினருக்கு விற்பனை செய்வதோ அல்லது விளம்பர நோக்கங்களுக்காக பகிர்வதோ இல்லை.'
                  : 'We do not sell, rent, or trade your personal contact information to any third parties for advertising or unauthorized purposes.'}
              </p>
              <p>
                {isTamil
                  ? 'கேள்விகள் அல்லது தகவல் திருத்தங்களுக்கு எங்களை 94431 88984 என்ற எண்ணில் தொடர்பு கொள்ளலாம்.'
                  : 'For any privacy inquiries or data update requests, please reach out to us at 94431 88984.'}
              </p>
            </div>
          </div>
        );

      case 'terms':
        return (
          <div>
            <div className="flex items-center gap-3 pb-4 border-b border-brand-greyBorder mb-5 text-brand-teal">
              <FileText className="w-5 h-5" />
              <h3 className="text-lg font-heading font-bold text-brand-navy">
                {isTamil ? 'விதிமுறைகள் & நிபந்தனைகள்' : 'Terms & Conditions'}
              </h3>
            </div>
            <div className="space-y-4 text-brand-slate text-sm leading-relaxed">
              <p>
                {isTamil
                  ? '1. ஆன்லைன் ஆர்டர்கள் ஸ்டார் சிமெண்ட் ஒர்க்ஸ் குழுவினரால் தயாரிப்பு இருப்பு மற்றும் டெலிவரி கட்டணங்கள் உறுதி செய்யப்பட்ட பிறகே இறுதியாகும்.'
                  : '1. Online orders are processed as purchase registrations. Final product availability and transportation fees are confirmed with the customer prior to dispatch.'}
              </p>
              <p>
                {isTamil
                  ? '2. சிமெண்ட் வளையங்கள் மற்றும் ப்ரீகாஸ்ட் பொருட்களின் அளவுகள் நிலையான வார்ப்பு அளவுகளின்படி தயாரிக்கப்படுகின்றன.'
                  : '2. All precast rings and concrete slabs are manufactured in standard moulding dimensions. Custom measurements are produced upon explicit request.'}
              </p>
              <p>
                {isTamil
                  ? '3. கட்டணங்கள் டெலிவரியின் போதோ அல்லது கடையில் நேரில் பெறும் போதோ ரொக்கமாக செலுத்தப்பட வேண்டும்.'
                  : '3. Payment is settled via cash/UPI upon site delivery or at shop pickup.'}
              </p>
            </div>
          </div>
        );

      case 'delivery':
        return (
          <div>
            <div className="flex items-center gap-3 pb-4 border-b border-brand-greyBorder mb-5 text-brand-teal">
              <Truck className="w-5 h-5" />
              <h3 className="text-lg font-heading font-bold text-brand-navy">
                {isTamil ? 'கனரக சிமெண்ட் டெலிவரி கொள்கை' : 'Heavy Cement Delivery Policy'}
              </h3>
            </div>
            <div className="space-y-4 text-brand-slate text-sm leading-relaxed">
              <p>
                {isTamil
                  ? 'ப்ரீகாஸ்ட் சிமெண்ட் உறைகள், மூடிகள் மற்றும் கான்கிரீட் தூண்கள் அதிக எடை கொண்டவை என்பதால், டெலிவரி கட்டணம் தூரம் மற்றும் வாகனத் தேவைக்கேற்ப நிர்ணயிக்கப்படும்.'
                  : 'Due to the substantial weight of precast cement rings, well liners, and heavy cover slabs, transport charges are calculated based on load tonnage, distance from our Dindigul yard, and site unloading conditions.'}
              </p>
              <p>
                {isTamil
                  ? 'தளத்தில் வாகனம் சென்று பொருட்கள் இறக்க ஏற்ற சரியான வழி மற்றும் இடம் இருப்பதை வாடிக்கையாளர் உறுதி செய்ய வேண்டும்.'
                  : 'Customers are requested to ensure safe vehicle access and unloading clearance at the designated site location.'}
              </p>
            </div>
          </div>
        );

      case 'cancellation':
        return (
          <div>
            <div className="flex items-center gap-3 pb-4 border-b border-brand-greyBorder mb-5 text-brand-teal">
              <RefreshCw className="w-5 h-5" />
              <h3 className="text-lg font-heading font-bold text-brand-navy">
                {isTamil ? 'ரத்து & மாற்றுதல் கொள்கை' : 'Cancellation & Modification Policy'}
              </h3>
            </div>
            <div className="space-y-4 text-brand-slate text-sm leading-relaxed">
              <p>
                {isTamil
                  ? 'வாகனம் தயாரிப்பு தளத்திலிருந்து புறப்படுவதற்கு முன் வாடிக்கையாளர்கள் ஆர்டரை ரத்து செய்யவோ அல்லது அளவுகளை மாற்றவோ கோரலாம்.'
                  : 'Standard catalog orders may be cancelled or modified at any time prior to vehicle dispatch from our Dindigul yard without penalty.'}
              </p>
              <p>
                {isTamil
                  ? 'விலை பேசி உறுதி செய்யப்பட்ட (Negotiated) ஆர்டர்கள் ஒப்புக்கொண்ட பிறகு பூட்டப்படும். மாற்றங்களுக்கு நிர்வாகத்தை தொடர்பு கொள்ளவும்.'
                  : 'Negotiated price orders become confirmed and locked upon agreement. For post-confirmation modifications, please reach out to our management team directly.'}
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navyDark/75 animate-fade-in"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white border border-brand-greyBorder rounded-lg p-6 sm:p-8 shadow-elevated max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close policy modal"
          className="absolute top-5 right-5 p-2 text-brand-muted hover:text-brand-navy rounded hover:bg-brand-grey transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {renderContent()}

        <div className="mt-6 pt-4 border-t border-brand-greyBorder flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded bg-brand-navy hover:bg-brand-teal text-white text-xs font-semibold transition-colors"
          >
            {isTamil ? 'மூடு' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
