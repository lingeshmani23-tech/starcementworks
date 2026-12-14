import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { AdminSettings } from '../../types';
import { formatTelLink, formatWhatsAppNumber } from '../../config/businessConfig';
import { SafeImage } from '../common/SafeImage';
import { Phone, MessageSquare, MapPin } from 'lucide-react';

interface AboutSectionProps {
  settings: AdminSettings;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ settings }) => {
  const { t, isTamil } = useLanguage();

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-brand-grey">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
          {/* Left: Large Uncluttered Photograph with Soft Aqua Offset Accent */}
          <div className="lg:col-span-6 relative">
            <div
              className="hidden sm:block absolute -bottom-5 -left-5 w-2/3 h-2/3 bg-brand-aqua/65 rounded-sm"
              aria-hidden="true"
            />
            <div className="relative z-10 aspect-[4/3] w-full overflow-hidden rounded-sm bg-brand-navy/10 shadow-elevated">
              <SafeImage
                src="/images/precast-column.jpg"
                fallbackSrc="/images/cement-rings.jpg"
                alt="Star Cement Works precast concrete operations and Dindigul manufacturing yard"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right: Borderless Editorial Introduction */}
          <div className="lg:col-span-6 space-y-7">
            {/* Subtle Industrial Accent */}
            <div className="flex items-center gap-3">
              <span className="w-10 h-1 bg-brand-teal" />
              <span className="w-3 h-1 bg-brand-aqua" />
              <span className="type-label text-brand-teal uppercase tracking-[0.16em]">
                {isTamil ? 'நிறுவன அறிமுகம்' : 'Established in Dindigul'}
              </span>
            </div>

            <div className="space-y-4">
              <h2 className="type-section-title text-brand-navy">
                {t.aboutTitle}
              </h2>

              <p className="type-body-lg text-brand-navy/90 leading-relaxed">
                {t.aboutContent}
              </p>

              <p className="type-body text-brand-slate leading-relaxed">
                {isTamil
                  ? 'நாங்கள் கிணறு உறைகள், செப்டிக் டேங்க் அமைப்புகள், கான்கிரீட் மூடிப் பலகைகள், வேலித் தூண்கள் மற்றும் வடிகால் கால்வாய்களைத் தரமான கலவையில் தயாரித்துத் தருகிறோம். திண்டுக்கல் முழுவதும் உள்ள ஒப்பந்ததாரர்கள் மற்றும் வீட்டு உரிமையாளர்களுக்கு நேரடி கள விநியோகம் செய்கிறோம்.'
                  : 'From heavy-duty well liners and interlocking septic chambers to reinforced fencing poles and inspection cover slabs, every unit is cured for structural longevity and dispatched directly from our Palani Road and Nattam Road yards.'}
              </p>
            </div>

            <div className="pt-4 border-t border-brand-greyBorder flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-brand-muted font-medium">
                {settings.addressDisplay} — PIN {settings.pincode}
              </div>

              <div className="flex flex-wrap items-center gap-3 font-heading">
                <a
                  href={formatTelLink(settings.phonePrimary)}
                  className="px-5 py-2.5 rounded-full bg-brand-navy hover:bg-brand-navyLight text-white font-semibold text-xs flex items-center gap-2 transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-brand-aqua" />
                  <span>{settings.phonePrimary}</span>
                </a>

                <a
                  href={`https://wa.me/${formatWhatsAppNumber(settings.whatsappNumber)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-full bg-brand-teal hover:bg-brand-tealDark text-white font-semibold text-xs flex items-center gap-2 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{t.whatsappUs}</span>
                </a>

                <a
                  href={settings.googleBusinessUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-full bg-white hover:bg-brand-aquaTint text-brand-navy font-semibold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-brand-teal" />
                  <span>Maps</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
