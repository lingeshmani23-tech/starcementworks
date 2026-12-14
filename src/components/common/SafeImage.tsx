import React, { useState, useEffect } from 'react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
}

/**
 * Image component with automatic fallback to local verified precast concrete photography.
 */
export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  fallbackSrc = '/images/cement-rings.jpg',
  alt = '',
  className = '',
  loading = 'lazy',
  decoding = 'async',
  ...rest
}) => {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        }
      }}
      className={className}
      {...rest}
    />
  );
};
