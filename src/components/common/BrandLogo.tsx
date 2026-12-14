import React from 'react';

interface BrandLogoProps {
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTamil?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  theme = 'dark',
  size = 'md',
  showTamil = true,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-11 h-11',
  };

  const titleSizes = {
    sm: 'text-sm',
    md: 'text-base sm:text-lg',
    lg: 'text-xl',
  };

  const isDark = theme === 'dark';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        className={`relative flex-shrink-0 ${iconSizes[size]} rounded bg-brand-navy border ${
          isDark ? 'border-brand-aqua/25' : 'border-brand-navy/15'
        } p-1 flex items-center justify-center`}
      >
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
          <circle cx="50" cy="50" r="40" stroke="#167D8D" strokeWidth="5" />
          <circle cx="50" cy="50" r="30" fill="#FFFFFF" />
          <path
            d="M50 25L55 39L69 40L58 49L62 63L50 54.5L38 63L42 49L31 40L45 39L50 25Z"
            fill="#167D8D"
          />
          <circle cx="50" cy="49.5" r="4" fill="#071B2B" />
        </svg>
      </div>

      <div className="flex flex-col">
        <div
          className={`font-heading font-bold tracking-tight leading-none ${titleSizes[size]} ${
            isDark ? 'text-white' : 'text-brand-navy'
          }`}
        >
          <span>STAR </span>
          <span className={isDark ? 'text-brand-aqua' : 'text-brand-teal'}>CEMENT </span>
          <span>WORKS</span>
        </div>

        {showTamil && (
          <span
            className={`text-[11px] font-medium font-tamil tracking-wide mt-1 ${
              isDark ? 'text-brand-aqua/75' : 'text-brand-muted'
            }`}
          >
            ஸ்டார் சிமெண்ட் ஒர்க்ஸ்
          </span>
        )}
      </div>
    </div>
  );
};
