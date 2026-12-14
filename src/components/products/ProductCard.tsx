import React, { useState, useRef, useEffect } from 'react';
import { Product, ProductVariant, AdminSettings } from '../../types/index';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { formatWhatsAppNumber } from '../../config/businessConfig';
import { SafeImage } from '../common/SafeImage';
import {
  ShoppingCart,
  Zap,
  MessageSquare,
  Plus,
  Minus,
  Check,
  Info,
  Ruler,
  Sparkles,
  TrendingDown,
} from 'lucide-react';

interface ProductCardProps {
  product: Product;
  settings: AdminSettings;
  onOpenDetails: (product: Product) => void;
  onBuyNowDirect: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onRequestNegotiationDirect?: (product: Product, variant?: ProductVariant, quantity?: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  settings,
  onOpenDetails,
  onBuyNowDirect,
  onRequestNegotiationDirect,
}) => {
  const { t, isTamil } = useLanguage();
  const { addToCart } = useCart();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(() => {
    return product.variants && product.variants.length > 0
      ? product.variants.find((v) => v.isDefault) || product.variants[0]
      : undefined;
  });

  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const currentPrice = selectedVariant?.price ?? product.price;
  const hasPrice = currentPrice !== undefined && currentPrice !== null;

  const bulkThreshold = product.bulkThreshold || settings.defaultBulkThreshold || 20;
  const isBulkDetected = quantity >= bulkThreshold;

  const handleAddToCart = () => {
    addToCart(product, selectedVariant, quantity);
    setAddedAnimation(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setAddedAnimation(false), 1400);
  };

  const handleBuyNow = () => {
    onBuyNowDirect(product, selectedVariant, quantity);
  };

  const handleRequestBestPrice = () => {
    if (onRequestNegotiationDirect) {
      onRequestNegotiationDirect(product, selectedVariant, quantity);
    } else {
      addToCart(product, selectedVariant, quantity);
    }
  };

  const variantSpecText = selectedVariant
    ? [
      selectedVariant.diameter ? `Dia: ${selectedVariant.diameter}` : null,
      selectedVariant.height ? `H: ${selectedVariant.height}` : null,
      selectedVariant.thickness ? `Thk: ${selectedVariant.thickness}` : null,
    ]
      .filter(Boolean)
      .join(' · ')
    : null;

  const whatsappMessage = encodeURIComponent(
    `Hello Star Cement Works, I would like to request the best price for:\nProduct: ${product.name}\n${selectedVariant ? `Variant: ${selectedVariant.name} (${variantSpecText || ''})\n` : ''
    }Quantity: ${quantity} ${product.unit}`
  );

  const isInStock = product.stock > 0;

  return (
    <article className="flex flex-col h-full rounded overflow-hidden bg-white border border-brand-greyBorder hover:border-brand-teal transition-colors duration-200 group shadow-architectural">
      {/* Product Image */}
      <div
        onClick={() => onOpenDetails(product)}
        className="relative aspect-[16/10] w-full overflow-hidden bg-brand-grey cursor-pointer"
      >
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transform group-hover:scale-[1.03] transition-transform duration-500"
        />

        <span className="absolute top-3 left-3 px-2 py-0.5 rounded-[3px] bg-brand-navy/90 text-brand-aqua font-mono text-[10px] font-semibold tracking-wider uppercase">
          {product.code}
        </span>

        <span
          className={`absolute top-3 right-3 px-2 py-0.5 rounded-[3px] text-[10px] font-semibold ${isInStock
            ? 'bg-brand-aqua text-brand-navy'
            : 'bg-brand-grey text-brand-slate'
            }`}
        >
          {isInStock ? t.inStock : t.availableOnDemand}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetails(product);
          }}
          className="absolute bottom-3 right-3 px-2.5 py-1.5 rounded bg-brand-navy/90 hover:bg-brand-teal text-white text-[11px] font-semibold flex items-center gap-1 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
        >
          <Info className="w-3.5 h-3.5" />
          <span>{isTamil ? 'விபரம்' : 'Specs'}</span>
        </button>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-brand-muted uppercase tracking-wider">
            <span className="truncate">{isTamil ? product.categoryNameTa : product.categoryNameEn}</span>
            {product.isNegotiationEnabled && (
              <span className="text-brand-teal font-semibold flex-shrink-0">
                {isTamil ? 'பேரம் உண்டு' : 'Bulk Rate'}
              </span>
            )}
          </div>

          <div>
            <h3
              onClick={() => onOpenDetails(product)}
              className="type-product-title text-brand-navy hover:text-brand-teal cursor-pointer transition-colors"
            >
              {isTamil ? product.nameTamil : product.name}
            </h3>
            <div className="text-xs text-brand-muted font-tamil font-medium mt-0.5 truncate">
              {isTamil ? product.name : product.nameTamil}
            </div>
          </div>

          <p className="text-xs text-brand-slate line-clamp-2 leading-relaxed font-body">
            {isTamil ? product.descriptionTamil : product.description}
          </p>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="pt-1.5 space-y-1.5">
              <label className="text-[11px] font-semibold text-brand-navy flex items-center gap-1">
                <Ruler className="w-3 h-3 text-brand-teal" />
                <span>{t.sizeSpec}</span>
              </label>

              <select
                value={selectedVariant?.id || ''}
                onChange={(e) => {
                  const v = product.variants.find((item) => item.id === e.target.value);
                  setSelectedVariant(v);
                }}
                aria-label={`Select size for ${product.name}`}
                className="w-full text-xs bg-brand-grey/50 border border-brand-greyBorder rounded px-3 py-2 text-brand-navy font-medium focus:border-brand-teal focus:outline-none"
              >
                {product.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {isTamil && v.nameTamil ? v.nameTamil : v.name}
                    {v.price ? ` — ₹${v.price}` : ` — ${isTamil ? 'விலை கேட்க' : 'Quote'}`}
                  </option>
                ))}
              </select>

              {variantSpecText && (
                <div className="text-[11px] text-brand-slate font-mono bg-brand-grey/60 px-2.5 py-1 rounded border border-brand-greyBorder">
                  {variantSpecText}
                </div>
              )}
            </div>
          )}

          {(!product.variants || product.variants.length === 0) && product.specificationsText && (
            <div className="text-[11px] text-brand-slate bg-brand-grey/60 p-2.5 rounded border border-brand-greyBorder leading-relaxed">
              {isTamil && product.specificationsTextTamil
                ? product.specificationsTextTamil
                : product.specificationsText}
            </div>
          )}

          {isBulkDetected && (
            <div className="p-2.5 rounded bg-brand-aquaTint border border-brand-aqua text-brand-navy text-xs flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-brand-navy block">{t.bulkOrderDetected}</span>
                <span className="text-[11px] text-brand-slate">{t.bulkThresholdPrompt}</span>
              </div>
            </div>
          )}
        </div>

        {/* Pricing & Actions */}
        <div className="pt-4 border-t border-brand-greyBorder space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              {hasPrice ? (
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-heading font-bold text-brand-navy tabular-nums">
                    ₹{currentPrice?.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-brand-muted font-medium">
                    / {isTamil ? product.unitTamil : product.unit}
                  </span>
                </div>
              ) : (
                <span className="text-xs font-semibold text-brand-teal">
                  {t.contactForPriceNote}
                </span>
              )}
            </div>

            <div className="flex items-center rounded bg-brand-grey/70 border border-brand-greyBorder p-0.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-1.5 text-brand-muted hover:text-brand-navy rounded"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center text-xs font-bold text-brand-navy tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="p-1.5 text-brand-muted hover:text-brand-navy rounded"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className={`w-full min-h-[40px] py-2 px-3 rounded text-xs font-heading font-semibold flex items-center justify-center gap-1.5 transition-colors ${addedAnimation
                ? 'bg-brand-navy text-brand-aqua'
                : 'bg-brand-teal hover:bg-brand-tealDark text-white'
                }`}
            >
              {addedAnimation ? (
                <>
                  <Check className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{isTamil ? 'சேர்க்கப்பட்டது' : 'Added'}</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{t.addToCart}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full min-h-[40px] py-2 px-3 rounded bg-brand-navy hover:bg-brand-navyLight text-white font-heading font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-brand-aqua flex-shrink-0" />
              <span className="truncate">{t.buyNow}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {product.isNegotiationEnabled && (
              <button
                type="button"
                onClick={handleRequestBestPrice}
                className="flex-1 min-h-[36px] py-2 px-2.5 rounded bg-brand-aquaTint hover:bg-brand-aqua/60 border border-brand-aqua text-brand-navy font-heading font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors"
              >
                <TrendingDown className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                <span className="truncate">{t.requestBestPrice}</span>
              </button>
            )}

            <a
              href={`https://wa.me/${formatWhatsAppNumber(settings.whatsappNumber)}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] py-2 px-3 rounded bg-white hover:bg-brand-grey border border-brand-greyBorder text-brand-navy text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors flex-shrink-0"
              title={t.enquireWhatsApp}
            >
              <MessageSquare className="w-3.5 h-3.5 text-brand-teal" />
              <span>{isTamil ? 'வாட்ஸ்அப்' : 'WhatsApp'}</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};
