import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { AdminSettings } from '../types';
import { formatTelLink, formatWhatsAppNumber } from '../config/businessConfig';
import {
  Phone,
  MessageSquare,
  MapPin,
  Clock,
  ArrowRight,
  ExternalLink,
  Navigation,
} from 'lucide-react';

interface ContactPageProps {
  settings: AdminSettings;
  onNavigateToProducts: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  settings,
  onNavigateToProducts,
}) => {
  const { t, isTamil } = useLanguage();

  return (
    <div className="bg-brand-grey min-h-full font-body">
      {/* Navy Header */}
      <div className="bg-brand-navy text-white border-b border-brand-navyLight">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-3">
          <div className="type-label text-brand-aqua uppercase">
            {isTamil ? 'திண்டுக்கல் கடை & தயாரிப்பு தளம்' : 'Dindigul Manufacturing Yard'}
          </div>
          <h1 className="type-section-title text-white">
            {t.contactTitle}
          </h1>
          <p className="text-brand-aqua/80 type-body-lg max-w-2xl">
            {t.contactSub}
          </p>
        </div>
      </div>

      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Contact Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded bg-white border border-brand-greyBorder space-y-4">
            <div className="w-10 h-10 rounded bg-brand-teal text-white flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-heading font-bold text-brand-navy">{t.phoneNumbersLabel}</h3>
              <p className="text-xs text-brand-muted mt-1">
                {isTamil ? 'உடனடி ஆர்டருக்கு நேரடியாக அழைக்க:' : 'Direct call for quick order placement:'}
              </p>
            </div>
            <div className="space-y-1.5 pt-1 tabular-nums">
              <a
                href={formatTelLink(settings.phonePrimary)}
                className="block font-heading font-bold text-base text-brand-navy hover:text-brand-teal transition-colors"
              >
                {settings.phonePrimary} ({isTamil ? 'முதன்மை' : 'Primary'})
              </a>
              <a
                href={formatTelLink(settings.phoneSecondary)}
                className="block font-heading font-bold text-sm text-brand-slate hover:text-brand-teal transition-colors"
              >
                {settings.phoneSecondary}
              </a>
            </div>
          </div>

          <div className="p-6 rounded bg-white border border-brand-greyBorder space-y-4">
            <div className="w-10 h-10 rounded bg-brand-navy text-brand-aqua flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-heading font-bold text-brand-navy">{t.whatsappLabel}</h3>
              <p className="text-xs text-brand-muted mt-1">
                {isTamil ? 'படங்கள், அளவுகள் அல்லது ஆர்டர் விவரங்களை அனுப்ப:' : 'Send photos, drawings or order requests:'}
              </p>
            </div>
            <div className="pt-1">
              <a
                href={`https://wa.me/${formatWhatsAppNumber(settings.whatsappNumber)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-xs transition-colors tabular-nums"
              >
                <span>{isTamil ? 'வாட்ஸ்அப்:' : 'Chat:'} {settings.whatsappNumber}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="p-6 rounded bg-white border border-brand-greyBorder space-y-4">
            <div className="w-10 h-10 rounded bg-brand-aquaTint text-brand-teal flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-heading font-bold text-brand-navy">{t.businessHoursLabel}</h3>
              <p className="text-xs text-brand-muted mt-1">
                {isTamil ? 'கடை மற்றும் விநியோக நேரங்கள்:' : 'Yard and dispatch operating hours:'}
              </p>
            </div>
            <div className="text-sm text-brand-navy font-medium pt-1 leading-relaxed">
              {t.businessHoursVal}
            </div>
          </div>
        </div>

        {/* Location & Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 p-7 sm:p-8 rounded bg-white border border-brand-greyBorder space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-heading font-semibold text-brand-teal uppercase tracking-wider">
                <MapPin className="w-4 h-4" />
                <span>{t.shopAddressLabel}</span>
              </div>
              <h2 className="text-2xl font-heading font-bold text-brand-navy">
                {settings.addressDisplay}
              </h2>
              <p className="text-sm text-brand-slate leading-relaxed">
                {isTamil ? 'ஸ்டார் சிமெண்ட் ஒர்க்ஸ், சிமெண்ட் & ப்ரீகாஸ்ட் தளம்' : 'Star Cement Works, Precast & Cement Rings Yard'}<br />
                {isTamil ? 'திண்டுக்கல், தமிழ்நாடு' : 'Dindigul, Tamil Nadu'} — PIN: {settings.pincode}
              </p>

              <div className="p-4 rounded bg-brand-grey/60 border border-brand-greyBorder text-xs space-y-1.5">
                <div className="font-heading font-bold text-brand-navy flex items-center gap-1.5">
                  <Navigation className="w-4 h-4 text-brand-teal" />
                  <span>{isTamil ? 'கூகுள் மேப்ஸ் வழிகாட்டுதல்' : 'Google Maps Directions'}</span>
                </div>
                <p className="text-brand-slate leading-relaxed">
                  {isTamil
                    ? 'திண்டுக்கல் நகரில் எங்கள் கான்கிரீட் தயாரிப்பு தளத்திற்கு நேரடியாக வந்து பார்வையிட அல்லது ஆர்டர் செய்ய கூகுள் மேப்ஸ் வழிகாட்டுதலைப் பயன்படுத்தலாம்.'
                    : 'Launch direct turn-by-turn navigation to Star Cement Works yard in Dindigul via Google Maps.'}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3 font-heading">
              <a
                href={settings.googleBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-semibold text-xs flex items-center gap-2 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>{isTamil ? 'கூகுள் மேப்ஸில் திறக்க' : 'Open in Google Maps'}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>

              <button
                type="button"
                onClick={onNavigateToProducts}
                className="px-5 py-3 rounded bg-brand-grey hover:bg-brand-aquaTint text-brand-navy border border-brand-greyBorder font-semibold text-xs flex items-center gap-2 transition-colors"
              >
                <span>{t.exploreCategories}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded overflow-hidden border border-brand-greyBorder bg-brand-navy relative min-h-[340px]">
            <iframe
              title="Star Cement Works Google Maps Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125438.455648834!2d77.90480397500002!3d10.367312350000002!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b00ab435949d01d%3A0x7d6f51bf93d8b136!2sDindigul%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '340px' }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full"
            />

            <a
              href={settings.googleBusinessUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-4 right-4 px-4 py-2 rounded bg-brand-navy text-white font-heading font-semibold text-xs flex items-center gap-2 shadow-elevated hover:bg-brand-teal transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-brand-aqua" />
              <span>{isTamil ? 'கூகுள் மேப்ஸில் திறக்க' : 'Open Maps App'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
