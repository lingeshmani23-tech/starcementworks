import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { AdminSettings } from '../../types';
import { Star, ExternalLink } from 'lucide-react';

interface GoogleReviewBadgeProps {
  settings: AdminSettings;
}

const SAMPLE_REVIEWS = [
  {
    num: '01',
    name: 'Ramesh M.',
    initials: 'RM',
    rating: 5,
    location: 'Dindigul Town',
    date: '2 weeks ago',
    commentEn:
      'Excellent quality cement rings delivered directly to our farm well site. Heavy load strength and very smooth finish. Highly recommended in Dindigul.',
    commentTa:
      'எங்கள் விவசாயக் கிணற்றுக்கு உயர்தர சிமெண்ட் உறைகள் சரியான நேரத்தில் கொண்டு வரப்பட்டன. சுமை தாங்கும் திறன் மிகவும் அருமை!',
  },
  {
    num: '02',
    name: 'Suresh Kumar',
    initials: 'SK',
    rating: 5,
    location: 'Palani Road, Dindigul',
    date: '1 month ago',
    commentEn:
      'Bought RCC fencing poles and septic tank cover slabs. Standard dimensions and factory direct fair pricing without middleman commission.',
    commentTa:
      'RCC வேலி தூண்கள் மற்றும் செப்டிக் டேங்க் மூடிகள் வாங்கினோம். தரமான தயாரிப்பு மற்றும் நியாயமான உற்பத்தி விலை.',
  },
  {
    num: '03',
    name: 'Velusamy P.',
    initials: 'VP',
    rating: 5,
    location: 'Nattam, Dindigul',
    date: '1 month ago',
    commentEn:
      'Fast WhatsApp order confirmation and prompt site delivery. Direct support for bulk requirement. Great service from Star Cement Works.',
    commentTa:
      'வாட்ஸ்அப் மூலம் உடனே ஆர்டர் உறுதி செய்யப்பட்டது. மொத்த தேவைக்கு சிறந்த சேவை அளித்தனர்!',
  },
];

export const GoogleReviewBadge: React.FC<GoogleReviewBadgeProps> = ({ settings }) => {
  const { t, isTamil } = useLanguage();

  const cardThemes = [
    {
      container: 'bg-brand-grey text-brand-navy',
      numColor: 'text-brand-teal',
      quoteColor: 'text-brand-slate',
      borderColor: 'border-brand-greyBorder',
      avatarBg: 'bg-brand-navy text-brand-aqua',
      metaColor: 'text-brand-muted',
    },
    {
      container: 'bg-brand-aquaTint text-brand-navy',
      numColor: 'text-brand-tealDark',
      quoteColor: 'text-brand-navy/85',
      borderColor: 'border-brand-aqua',
      avatarBg: 'bg-brand-teal text-white',
      metaColor: 'text-brand-slate',
    },
    {
      container: 'bg-brand-navy text-white',
      numColor: 'text-brand-aqua',
      quoteColor: 'text-brand-aqua/85',
      borderColor: 'border-brand-navyLight',
      avatarBg: 'bg-brand-teal text-white',
      metaColor: 'text-brand-aqua/70',
    },
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Rating Header Ledger */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-brand-greyBorder">
          <div className="flex items-center gap-5">
            <div className="text-4xl sm:text-5xl font-heading font-bold text-brand-navy tracking-tight tabular-nums">
              {settings.googleRating}
              <span className="text-lg font-medium text-brand-muted">/5</span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-brand-teal text-brand-teal" />
                ))}
              </div>
              <div className="text-sm font-heading font-bold text-brand-navy">
                {t.googleRatingText}
              </div>
              <div className="text-xs text-brand-muted">
                {settings.googleReviewCount}+{' '}
                {isTamil ? 'வாடிக்கையாளர் மதிப்புரைகள்' : 'Google customer reviews'}
              </div>
            </div>
          </div>

          <a
            href={settings.googleBusinessUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-navy hover:bg-brand-teal text-white text-xs font-heading font-semibold transition-colors self-start sm:self-auto"
          >
            <span>{t.seeReviewsOnGoogle}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Numbered Customer Experience Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_REVIEWS.map((rev, idx) => {
            const theme = cardThemes[idx % cardThemes.length];
            return (
              <blockquote
                key={rev.num}
                className={`p-7 rounded-sm flex flex-col justify-between space-y-6 ${theme.container}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-2xl font-bold ${theme.numColor}`}>
                      {rev.num}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-brand-teal text-brand-teal" />
                      ))}
                    </div>
                  </div>
                  <p className={`type-body leading-relaxed ${theme.quoteColor}`}>
                    “{isTamil ? rev.commentTa : rev.commentEn}”
                  </p>
                </div>

                <footer
                  className={`pt-4 border-t flex items-center justify-between gap-3 ${theme.borderColor}`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-full font-heading font-bold text-xs flex items-center justify-center ${theme.avatarBg}`}
                    >
                      {rev.initials}
                    </div>
                    <div>
                      <div className="text-xs font-heading font-bold">{rev.name}</div>
                      <div className={`text-[11px] ${theme.metaColor}`}>{rev.location}</div>
                    </div>
                  </div>
                  <span className={`text-[11px] ${theme.metaColor}`}>{rev.date}</span>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </div>
    </section>
  );
};
