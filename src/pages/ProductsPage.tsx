import React from 'react';
import { Product, ProductVariant, ProductCategory, AdminSettings } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { ProductGrid } from '../components/products/ProductGrid';
import { ShieldCheck, MapPin } from 'lucide-react';

interface ProductsPageProps {
  products: Product[];
  settings: AdminSettings;
  selectedCategory: ProductCategory | 'all';
  onSelectCategory: (category: ProductCategory | 'all') => void;
  onOpenDetails: (product: Product) => void;
  onBuyNowDirect: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onRequestNegotiationDirect?: (product: Product, variant?: ProductVariant, quantity?: number) => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  products,
  settings,
  selectedCategory,
  onSelectCategory,
  onOpenDetails,
  onBuyNowDirect,
  onRequestNegotiationDirect,
}) => {
  const { t, isTamil } = useLanguage();

  return (
    <div className="bg-brand-grey min-h-full">
      {/* Dark Navy Catalog Header */}
      <div className="bg-brand-navy text-white border-b border-brand-navyLight">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-2.5">
          <div className="type-label text-brand-aqua uppercase">
            {isTamil ? 'தயாரிப்புகள் பட்டியல்' : 'Precast & Concrete Catalog'}
          </div>
          <h1 className="type-section-title text-white">
            {t.productsTitle}
          </h1>
          <p className="text-brand-aqua/80 type-body-lg max-w-2xl">
            {t.productsSub}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-brand-aqua/75 pt-2 font-body">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-brand-teal" />
              <span>{settings.addressDisplay}</span>
            </span>
            <span className="text-brand-navyLight">·</span>
            <span className="inline-flex items-center gap-1.5 text-brand-aqua font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-teal" />
              <span>{isTamil ? 'நேரடி தயாரிப்பாளர் உத்தரவாதம்' : 'Factory Direct Supply'}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Marketplace Content */}
      <div className="py-7 sm:py-9 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProductGrid
          products={products}
          settings={settings}
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
          onOpenDetails={onOpenDetails}
          onBuyNowDirect={onBuyNowDirect}
          onRequestNegotiationDirect={onRequestNegotiationDirect}
        />
      </div>
    </div>
  );
};
