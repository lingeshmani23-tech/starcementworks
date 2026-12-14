import React, { useState, useMemo } from 'react';
import { Product, ProductVariant, ProductCategory, AdminSettings } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { PRODUCT_CATEGORIES } from '../../data/initialData';
import { ProductCard } from './ProductCard';
import { Search, SlidersHorizontal, PackageX } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  settings: AdminSettings;
  selectedCategory: ProductCategory | 'all';
  onSelectCategory: (category: ProductCategory | 'all') => void;
  onOpenDetails: (product: Product) => void;
  onBuyNowDirect: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onRequestNegotiationDirect?: (product: Product, variant?: ProductVariant, quantity?: number) => void;
}

type SortOption = 'featured' | 'price-low' | 'price-high' | 'newest' | 'name';

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  settings,
  selectedCategory,
  onSelectCategory,
  onOpenDetails,
  onBuyNowDirect,
  onRequestNegotiationDirect,
}) => {
  const { t, isTamil } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => p.isActive)
      .filter((p) => {
        if (selectedCategory !== 'all' && p.category !== selectedCategory) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = p.name.toLowerCase().includes(q);
          const matchTamil = p.nameTamil.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          const matchCode = p.code.toLowerCase().includes(q);
          const matchCategory = p.categoryNameEn.toLowerCase().includes(q) || p.categoryNameTa.includes(q);
          return matchName || matchTamil || matchDesc || matchCode || matchCategory;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'featured') {
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          return 0;
        }
        if (sortBy === 'price-low') {
          return (a.price || 999999) - (b.price || 999999);
        }
        if (sortBy === 'price-high') {
          return (b.price || 0) - (a.price || 0);
        }
        if (sortBy === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'name') {
          return a.name.localeCompare(b.name);
        }
        return 0;
      });
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-16 py-2.5 rounded bg-white border border-brand-greyBorder text-sm text-brand-navy placeholder-brand-muted focus:border-brand-teal focus:outline-none transition-colors font-body"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-brand-muted hover:text-brand-teal font-semibold"
              >
                {isTamil ? 'அழி' : 'Clear'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-brand-muted flex-shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="text-xs sm:text-sm bg-white border border-brand-greyBorder rounded px-3 py-2.5 text-brand-navy font-body font-medium focus:border-brand-teal focus:outline-none"
            >
              <option value="featured">{t.sortFeatured}</option>
              <option value="price-low">{t.sortPriceLow}</option>
              <option value="price-high">{t.sortPriceHigh}</option>
              <option value="newest">{t.sortNewest}</option>
              <option value="name">{isTamil ? 'பெயர் (A-Z)' : 'Name (A-Z)'}</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {PRODUCT_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <button
                type="button"
                key={category.id}
                onClick={() => onSelectCategory(category.id as ProductCategory | 'all')}
                className={`px-3.5 py-2 rounded text-xs font-heading font-semibold whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-brand-navy text-white'
                    : 'bg-white hover:bg-brand-aquaTint text-brand-slate border border-brand-greyBorder'
                }`}
              >
                {isTamil ? category.nameTa : category.nameEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Introduction Banner (when filtering by specific division) */}
      {selectedCategory !== 'all' && (
        <div className="bg-brand-aquaTint/70 border border-brand-aqua/60 rounded-sm px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="type-label text-brand-teal uppercase">
              {isTamil ? 'தயாரிப்புப் பிரிவு' : 'Selected Division'}
            </div>
            <h2 className="type-subheading text-brand-navy font-heading font-bold">
              {PRODUCT_CATEGORIES.find((c) => c.id === selectedCategory)?.[
                isTamil ? 'nameTa' : 'nameEn'
              ] || selectedCategory}
            </h2>
          </div>
          <div className="text-xs text-brand-slate font-body">
            {isTamil
              ? 'மொத்த ஆர்டர்களுக்கு ஒவ்வொரு பொருளிலும் "சிறந்த விலை கோருக" என்பதைப் பயன்படுத்தவும்.'
              : 'Need bulk contractor rates? Use "Request Best Price" on any product below.'}
          </div>
        </div>
      )}

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-brand-muted pt-1 font-body border-b border-brand-greyBorder pb-3">
        <div>
          {isTamil ? (
            <>
              <span className="font-bold text-brand-navy tabular-nums">{filteredProducts.length}</span> பொருட்கள் காட்டப்படுகின்றன
            </>
          ) : (
            <>
              Showing <span className="font-bold text-brand-navy tabular-nums">{filteredProducts.length}</span> products
            </>
          )}
          {selectedCategory !== 'all' && (
            <span>
              {' '}{isTamil ? '·' : 'in'}{' '}
              <span className="text-brand-teal font-semibold">
                {PRODUCT_CATEGORIES.find((c) => c.id === selectedCategory)?.[isTamil ? 'nameTa' : 'nameEn'] || selectedCategory}
              </span>
            </span>
          )}
        </div>

        {(searchQuery || selectedCategory !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onSelectCategory('all');
            }}
            className="text-brand-teal hover:underline font-semibold"
          >
            {isTamil ? 'வடிகட்டியை மீட்டமை' : 'Reset Filters'}
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              settings={settings}
              onOpenDetails={onOpenDetails}
              onBuyNowDirect={onBuyNowDirect}
              onRequestNegotiationDirect={onRequestNegotiationDirect}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center space-y-3 bg-white rounded border border-brand-greyBorder">
          <div className="w-12 h-12 rounded bg-brand-grey flex items-center justify-center mx-auto text-brand-muted">
            <PackageX className="w-6 h-6" />
          </div>
          <h3 className="text-base font-heading font-bold text-brand-navy">
            {t.noProductsFound}
          </h3>
          <p className="text-xs text-brand-muted max-w-sm mx-auto font-body">
            {isTamil
              ? 'தேடல் சொல்லை மாற்றிப் பார்க்கவும் அல்லது வேறு பிரிவைத் தேர்வு செய்யவும்.'
              : 'Try adjusting your search query or choosing another category filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onSelectCategory('all');
            }}
            className="mt-2 px-5 py-2.5 rounded bg-brand-teal text-white text-xs font-heading font-semibold"
          >
            {isTamil ? 'அனைத்து பொருட்களையும் காட்டு' : 'Show All Products'}
          </button>
        </div>
      )}
    </div>
  );
};
