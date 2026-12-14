import React, { useState, useRef, useEffect } from 'react';
import { Product, ProductVariant, AdminSettings } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { SafeImage } from '../common/SafeImage';
import {
  ArrowRight,
  ShoppingCart,
  TrendingDown,
  Plus,
  Minus,
  Check,
  Info,
} from 'lucide-react';

interface EditorialProductShowcaseProps {
  products: Product[];
  settings: AdminSettings;
  onOpenDetails: (product: Product) => void;
  onBuyNowDirect: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onRequestNegotiationDirect?: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onViewAll: () => void;
}

interface EditorialProductItemProps {
  product: Product;
  variantStyle: 'lead-dark' | 'card-aqua' | 'card-white';
  onOpenDetails: (product: Product) => void;
  onBuyNowDirect: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onRequestNegotiationDirect?: (product: Product, variant?: ProductVariant, quantity?: number) => void;
}

const EditorialProductItem: React.FC<EditorialProductItemProps> = ({
  product,
  variantStyle,
  onOpenDetails,
  onBuyNowDirect,
  onRequestNegotiationDirect,
}) => {
  const { language, t, isTamil } = useLanguage();
  const { addToCart } = useCart();

  const [selectedVariantId, setSelectedVariantId] = useState<string>(() => {
    const def = product.variants.find((v) => v.isDefault) || product.variants[0];
    return def?.id || '';
  });
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const displayName = isTamil ? product.nameTamil : product.name;
  const displayDesc = isTamil ? product.descriptionTamil : product.description;
  const displayCategory = isTamil ? product.categoryNameTa : product.categoryNameEn;
  const displayPrice = selectedVariant?.price ?? product.price;
  const hasPrice = displayPrice !== undefined && displayPrice !== null;
  const stockCount = selectedVariant?.stock ?? product.stock;
  const inStock = stockCount > 0;

  const variantSpecs = selectedVariant
    ? [
        selectedVariant.diameter ? `${isTamil ? 'விட்டம்' : 'Dia'}: ${selectedVariant.diameter}` : null,
        selectedVariant.height ? `${isTamil ? 'உயரம்' : 'H'}: ${selectedVariant.height}` : null,
        selectedVariant.thickness ? `${isTamil ? 'தடிமன்' : 'Thk'}: ${selectedVariant.thickness}` : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  const handleAdd = () => {
    addToCart(product, selectedVariant, quantity);
    setJustAdded(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1600);
  };

  const handleBuy = () => {
    onBuyNowDirect(product, selectedVariant, quantity);
  };

  const handleNeg = () => {
    if (onRequestNegotiationDirect) {
      onRequestNegotiationDirect(product, selectedVariant, quantity);
    } else {
      onOpenDetails(product);
    }
  };

  const isDarkPanel = variantStyle === 'lead-dark';

  const renderControls = () => (
    <div className="space-y-4 flex-1 flex flex-col justify-between">
      <div className="space-y-3">
        {/* Category & Stock Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`type-label uppercase tracking-[0.14em] ${
              isDarkPanel ? 'text-brand-aqua' : 'text-brand-teal'
            }`}
          >
            {displayCategory}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
              inStock
                ? isDarkPanel
                  ? 'bg-brand-teal/25 text-brand-aqua'
                  : 'bg-brand-aquaTint text-brand-tealDark'
                : 'bg-brand-grey text-brand-muted'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                inStock ? 'bg-brand-teal' : 'bg-brand-muted'
              }`}
            />
            {inStock ? t.inStock : isTamil ? 'கையிருப்பு இல்லை' : 'Out of Stock'}
          </span>
        </div>

        {/* Product Title & Description */}
        <div className="space-y-1.5">
          <h3
            onClick={() => onOpenDetails(product)}
            className={`type-subheading font-heading font-bold cursor-pointer transition-colors ${
              isDarkPanel
                ? 'text-white hover:text-brand-aqua'
                : 'text-brand-navy hover:text-brand-teal'
            }`}
          >
            {displayName}
          </h3>
          <p
            className={`type-body leading-relaxed line-clamp-2 ${
              isDarkPanel ? 'text-brand-aqua/80' : 'text-brand-slate'
            }`}
          >
            {displayDesc}
          </p>
          {variantSpecs && (
            <div
              className={`text-xs font-medium tabular-nums pt-0.5 ${
                isDarkPanel ? 'text-brand-aqua/75' : 'text-brand-muted'
              }`}
            >
              {variantSpecs}
            </div>
          )}
        </div>

        {/* Variant Size Selector */}
        {product.variants.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <div
              className={`text-[11px] font-heading font-semibold uppercase tracking-wider ${
                isDarkPanel ? 'text-brand-aqua/70' : 'text-brand-muted'
              }`}
            >
              {isTamil ? 'அளவைத் தேர்ந்தெடுக்கவும்' : 'Select Size / Specification'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {product.variants.map((variant) => {
                const active = variant.id === selectedVariant?.id;
                return (
                  <button
                    type="button"
                    key={variant.id}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      active
                        ? 'bg-brand-teal text-white'
                        : isDarkPanel
                        ? 'bg-brand-navyLight text-brand-aqua/85 hover:text-white'
                        : 'bg-brand-grey text-brand-navy hover:bg-brand-aquaTint'
                    }`}
                  >
                    {language === 'ta' && variant.nameTamil ? variant.nameTamil : variant.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Price, Quantity & Actions */}
      <div className="space-y-4 pt-2">
        <div
          className={`pt-3.5 border-t flex flex-wrap items-center justify-between gap-3 ${
            isDarkPanel ? 'border-brand-navyLight' : 'border-brand-greyBorder'
          }`}
        >
          <div>
            <div
              className={`text-[11px] uppercase tracking-wider font-heading ${
                isDarkPanel ? 'text-brand-aqua/65' : 'text-brand-muted'
              }`}
            >
              {hasPrice
                ? isTamil
                  ? 'ஒரு யூனிட் விலை'
                  : 'Yard Price'
                : isTamil
                ? 'தனிப்பயன் விலை'
                : 'Custom Pricing'}
            </div>
            <div
              className={`font-heading font-bold text-xl tabular-nums ${
                isDarkPanel ? 'text-white' : 'text-brand-navy'
              }`}
            >
              {hasPrice && displayPrice !== undefined ? (
                <>
                  ₹{displayPrice.toLocaleString('en-IN')}
                  <span
                    className={`text-xs font-normal ml-1.5 ${
                      isDarkPanel ? 'text-brand-aqua/75' : 'text-brand-muted'
                    }`}
                  >
                    / {isTamil ? product.unitTamil : product.unit}
                  </span>
                </>
              ) : (
                <span className="text-base text-brand-teal">
                  {isTamil ? 'விலைக்குத் தொடர்பு கொள்ளவும்' : 'Contact for Price'}
                </span>
              )}
            </div>
          </div>

          <div
            className={`inline-flex items-center rounded-full border ${
              isDarkPanel
                ? 'border-brand-navyLight bg-brand-navyDark'
                : 'border-brand-greyBorder bg-brand-grey'
            }`}
          >
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className={`p-1.5 px-2.5 transition-colors ${
                isDarkPanel
                  ? 'text-brand-aqua hover:text-white'
                  : 'text-brand-navy hover:text-brand-teal'
              }`}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span
              className={`px-2.5 text-xs font-heading font-bold tabular-nums ${
                isDarkPanel ? 'text-white' : 'text-brand-navy'
              }`}
            >
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity((q) => q + 1)}
              className={`p-1.5 px-2.5 transition-colors ${
                isDarkPanel
                  ? 'text-brand-aqua hover:text-white'
                  : 'text-brand-navy hover:text-brand-teal'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAdd}
            disabled={!inStock}
            className={`px-4 py-2 rounded-full type-btn flex items-center gap-1.5 transition-colors disabled:opacity-50 ${
              justAdded
                ? 'bg-brand-navyLight text-brand-aqua'
                : 'bg-brand-teal hover:bg-brand-tealDark text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{isTamil ? 'சேர்க்கப்பட்டது' : 'Added'}</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>{t.addToCart}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleBuy}
            disabled={!inStock}
            className={`px-4 py-2 rounded-full type-btn transition-colors disabled:opacity-50 ${
              isDarkPanel
                ? 'bg-white text-brand-navy hover:bg-brand-aqua'
                : 'bg-brand-navy text-white hover:bg-brand-navyLight'
            }`}
          >
            {t.buyNow}
          </button>

          {product.isNegotiationEnabled !== false && (
            <button
              type="button"
              onClick={handleNeg}
              className={`px-3.5 py-2 rounded-full text-xs font-heading font-semibold flex items-center gap-1.5 border transition-colors ${
                isDarkPanel
                  ? 'border-brand-aqua/35 text-brand-aqua hover:border-brand-aqua hover:text-white'
                  : 'border-brand-teal/40 text-brand-tealDark hover:bg-brand-aquaTint'
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5" />
              <span>{t.requestBestPrice}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenDetails(product)}
            aria-label={`View specifications for ${displayName}`}
            className={`p-2 rounded-full transition-colors ml-auto ${
              isDarkPanel
                ? 'text-brand-aqua/75 hover:text-white hover:bg-brand-navyLight'
                : 'text-brand-muted hover:text-brand-navy hover:bg-brand-grey'
            }`}
            title={isTamil ? 'விவரங்கள்' : 'Specifications'}
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  if (variantStyle === 'lead-dark') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-0">
        <div
          onClick={() => onOpenDetails(product)}
          className="lg:col-span-7 relative cursor-pointer group"
        >
          <div className="aspect-[16/10] w-full overflow-hidden rounded-sm bg-brand-grey">
            <SafeImage
              src={product.imageUrl}
              alt={displayName}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
          </div>
        </div>
        <div className="lg:col-span-6 lg:-ml-12 relative z-10 mt-4 lg:mt-0 bg-brand-navy text-white p-6 sm:p-8 rounded-sm shadow-elevated">
          {renderControls()}
        </div>
      </div>
    );
  }

  return (
    <article
      className={`flex flex-col h-full rounded-sm overflow-hidden transition-shadow ${
        variantStyle === 'card-aqua'
          ? 'bg-brand-aquaTint/65 border border-brand-aqua/50 shadow-card'
          : 'bg-white border border-brand-greyBorder shadow-card'
      }`}
    >
      <div
        onClick={() => onOpenDetails(product)}
        className="aspect-[16/9] w-full overflow-hidden bg-brand-grey cursor-pointer group"
      >
        <SafeImage
          src={product.imageUrl}
          alt={displayName}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />
      </div>
      <div className="p-6 flex-1 flex flex-col">{renderControls()}</div>
    </article>
  );
};

export const EditorialProductShowcase: React.FC<EditorialProductShowcaseProps> = ({
  products,
  onOpenDetails,
  onBuyNowDirect,
  onRequestNegotiationDirect,
  onViewAll,
}) => {
  const { t, isTamil } = useLanguage();

  const showcaseProducts = products.filter((p) => p.isActive && p.isFeatured).slice(0, 3);
  if (showcaseProducts.length === 0) return null;

  const [leadProduct, ...secondaryProducts] = showcaseProducts;

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 lg:space-y-10">
        {/* Compact Editorial Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-brand-greyBorder pb-6">
          <div className="space-y-2 max-w-3xl">
            <div className="type-label text-brand-teal uppercase tracking-[0.18em]">
              {isTamil ? 'முதன்மை தயாரிப்புத் தொகுப்பு' : 'Signature Precast Collection'}
            </div>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-brand-navy tracking-tight leading-[1.15]">
              {isTamil
                ? 'நேரடி கள தயாரிப்புகள் & உடனடி விலைப்பட்டியல்'
                : 'Crafted in Concrete. Priced Direct from the Yard.'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-navy hover:bg-brand-teal text-white type-btn transition-colors self-start md:self-auto flex-shrink-0"
          >
            <span>{t.viewAllProducts}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 1 + 2 Asymmetrical Editorial Layout (No Empty Columns or Dead Vertical Gaps) */}
        <div className="space-y-8">
          <EditorialProductItem
            product={leadProduct}
            variantStyle="lead-dark"
            onOpenDetails={onOpenDetails}
            onBuyNowDirect={onBuyNowDirect}
            onRequestNegotiationDirect={onRequestNegotiationDirect}
          />

          {secondaryProducts.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {secondaryProducts.map((product, idx) => (
                <EditorialProductItem
                  key={product.id}
                  product={product}
                  variantStyle={idx % 2 === 0 ? 'card-aqua' : 'card-white'}
                  onOpenDetails={onOpenDetails}
                  onBuyNowDirect={onBuyNowDirect}
                  onRequestNegotiationDirect={onRequestNegotiationDirect}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
