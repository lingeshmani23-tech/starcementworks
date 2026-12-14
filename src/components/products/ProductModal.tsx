import React, { useState, useEffect } from 'react';
import { Product, ProductVariant, AdminSettings } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { formatWhatsAppNumber } from '../../config/businessConfig';
import { SafeImage } from '../common/SafeImage';
import {
  X,
  ShoppingCart,
  Zap,
  MessageSquare,
  Check,
  Ruler,
  TrendingDown,
  Minus,
  Plus,
} from 'lucide-react';

interface ProductModalProps {
  product: Product | null;
  settings: AdminSettings;
  onClose: () => void;
  onBuyNowDirect: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onRequestNegotiationDirect?: (product: Product, variant?: ProductVariant, quantity?: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  settings,
  onClose,
  onBuyNowDirect,
  onRequestNegotiationDirect,
}) => {
  const { t, isTamil } = useLanguage();
  const { addToCart } = useCart();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  useEffect(() => {
    if (product) {
      const defaultVar =
        product.variants && product.variants.length > 0
          ? product.variants.find((v) => v.isDefault) || product.variants[0]
          : undefined;
      setSelectedVariant(defaultVar);
      setQuantity(1);
      setAddedAnimation(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const currentPrice = selectedVariant?.price ?? product.price;
  const hasPrice = currentPrice !== undefined && currentPrice !== null;

  const handleAddToCart = () => {
    addToCart(product, selectedVariant, quantity);
    setAddedAnimation(true);
    setTimeout(() => {
      setAddedAnimation(false);
      onClose();
    }, 900);
  };

  const handleBuyNow = () => {
    onClose();
    onBuyNowDirect(product, selectedVariant, quantity);
  };

  const handleRequestBestPrice = () => {
    onClose();
    if (onRequestNegotiationDirect) {
      onRequestNegotiationDirect(product, selectedVariant, quantity);
    } else {
      addToCart(product, selectedVariant, quantity);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Star Cement Works, I would like specs & pricing for:\nProduct: ${product.name}\n${selectedVariant ? `Variant: ${selectedVariant.name}\n` : ''}Quantity: ${quantity} ${product.unit}`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navyDark/75 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-brand-greyBorder rounded-lg p-6 sm:p-8 shadow-elevated max-h-[90vh] overflow-y-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 p-2 text-brand-muted hover:text-brand-navy rounded hover:bg-brand-grey transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col sm:flex-row gap-5 items-start pr-8">
          <SafeImage
            src={product.imageUrl}
            alt={product.name}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded object-cover bg-brand-grey border border-brand-greyBorder flex-shrink-0"
          />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-[3px] bg-brand-navy text-brand-aqua text-[11px] font-mono font-semibold uppercase">
                {product.code}
              </span>
              <span className="text-xs text-brand-muted font-medium">
                {isTamil ? product.categoryNameTa : product.categoryNameEn}
              </span>
            </div>
            <h2 className="type-subheading text-brand-navy">
              {isTamil ? product.nameTamil : product.name}
            </h2>
            <p className="text-xs text-brand-teal font-tamil font-semibold">
              {isTamil ? product.name : product.nameTamil}
            </p>
          </div>
        </div>

        <div className="space-y-2 border-t border-brand-greyBorder pt-5">
          <h3 className="text-xs font-heading font-semibold text-brand-muted uppercase tracking-wider">
            {isTamil ? 'தயாரிப்பு விளக்கம்' : 'Product Overview'}
          </h3>
          <p className="text-sm text-brand-slate leading-relaxed font-body">
            {isTamil ? product.descriptionTamil : product.description}
          </p>
          {product.specificationsText && (
            <p className="text-xs text-brand-muted leading-relaxed pt-1">
              {isTamil && product.specificationsTextTamil
                ? product.specificationsTextTamil
                : product.specificationsText}
            </p>
          )}
        </div>

        {product.variants && product.variants.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-brand-greyBorder">
            <div className="flex items-center gap-2 text-xs font-heading font-semibold text-brand-navy uppercase tracking-wider">
              <Ruler className="w-4 h-4 text-brand-teal" />
              <span>{isTamil ? 'கிடைக்கும் அளவுகள் மற்றும் விவரக்குறிப்புகள்' : 'Available Sizes & Specifications'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {product.variants.map((v) => {
                const isSelected = selectedVariant?.id === v.id;
                const specs = [
                  v.diameter ? `Dia: ${v.diameter}` : null,
                  v.height ? `H: ${v.height}` : null,
                  v.thickness ? `Thk: ${v.thickness}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <button
                    type="button"
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`p-3.5 rounded border text-left transition-colors ${isSelected
                      ? 'border-brand-teal bg-brand-aquaTint'
                      : 'border-brand-greyBorder bg-brand-grey/40 hover:border-brand-navy'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-heading font-bold text-brand-navy">
                      <span>{isTamil && v.nameTamil ? v.nameTamil : v.name}</span>
                      <span className="text-brand-teal font-bold tabular-nums">
                        {v.price ? `₹${v.price}` : (isTamil ? 'விலை கேட்க' : 'Quote')}
                      </span>
                    </div>
                    {specs && (
                      <div className="text-[11px] text-brand-muted mt-1 font-mono">
                        {specs}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="p-4 sm:p-5 rounded bg-brand-grey/60 border border-brand-greyBorder flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold text-brand-muted uppercase tracking-wider block">
              {isTamil ? 'அலகு விலை' : 'Unit Price'}
            </span>
            {hasPrice ? (
              <div className="text-2xl font-heading font-bold text-brand-navy mt-0.5 tabular-nums">
                ₹{currentPrice?.toLocaleString('en-IN')}
                <span className="text-xs text-brand-muted font-medium ml-1">
                  / {isTamil ? product.unitTamil : product.unit}
                </span>
              </div>
            ) : (
              <span className="text-sm font-heading font-bold text-brand-teal">{t.contactForPriceNote}</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-brand-slate">{t.quantity}:</span>
            <div className="flex items-center rounded bg-white border border-brand-greyBorder p-0.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-2 text-brand-muted hover:text-brand-navy rounded"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-9 text-center font-bold text-brand-navy text-sm tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="p-2 text-brand-muted hover:text-brand-navy rounded"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-heading">
            <button
              type="button"
              onClick={handleAddToCart}
              className={`py-3 px-4 rounded text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${addedAnimation
                ? 'bg-brand-navy text-brand-aqua'
                : 'bg-brand-teal hover:bg-brand-tealDark text-white'
                }`}
            >
              {addedAnimation ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
              <span>{addedAnimation ? (isTamil ? 'சேர்க்கப்பட்டது' : 'Added!') : t.addToCart}</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="py-3 px-4 rounded bg-brand-navy hover:bg-brand-navyLight text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Zap className="w-4 h-4 text-brand-aqua" />
              <span>{t.buyNow}</span>
            </button>

            {product.isNegotiationEnabled && (
              <button
                type="button"
                onClick={handleRequestBestPrice}
                className="py-3 px-4 rounded bg-brand-aquaTint hover:bg-brand-aqua/60 border border-brand-aqua text-brand-navy font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <TrendingDown className="w-4 h-4 text-brand-teal" />
                <span>{t.requestBestPrice}</span>
              </button>
            )}
          </div>

          <a
            href={`https://wa.me/${formatWhatsAppNumber(settings.whatsappNumber)}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded bg-white hover:bg-brand-grey border border-brand-greyBorder text-brand-navy text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-brand-teal" />
            <span>{t.enquireWhatsApp}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
