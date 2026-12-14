import React from 'react';
import { Product, ProductVariant, ProductCategory, AdminSettings } from '../types';
import { Hero } from '../components/home/Hero';
import { AboutSection } from '../components/home/AboutSection';
import { CategoryGrid } from '../components/home/CategoryGrid';
import { FullWidthShowcase } from '../components/home/FullWidthShowcase';
import { EditorialProductShowcase } from '../components/home/EditorialProductShowcase';
import { HowItWorks } from '../components/home/HowItWorks';
import { WhyChooseUs } from '../components/home/WhyChooseUs';
import { GoogleReviewBadge } from '../components/home/GoogleReviewBadge';
import { GallerySection } from '../components/home/GallerySection';
import { FinalCtaSection } from '../components/home/FinalCtaSection';

interface HomePageProps {
  products: Product[];
  settings: AdminSettings;
  onNavigateToProducts: (category?: ProductCategory | 'all') => void;
  onNavigateToContact?: () => void;
  onOpenDetails: (product: Product) => void;
  onBuyNowDirect: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  onRequestNegotiationDirect?: (product: Product, variant?: ProductVariant, quantity?: number) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  settings,
  onNavigateToProducts,
  onNavigateToContact,
  onOpenDetails,
  onBuyNowDirect,
  onRequestNegotiationDirect,
}) => {
  return (
    <div className="space-y-0">
      {/* 1. Immersive Full-Bleed Architectural Hero */}
      <Hero
        settings={settings}
        onOrderNow={() => onNavigateToProducts('all')}
        onExploreProducts={() => onNavigateToProducts('all')}
      />

      {/* 2. Spacious Two-Column Introduction (Photo Left, Borderless Editorial Right) */}
      <AboutSection settings={settings} />

      {/* 3. Varied Material Division Compositions */}
      <CategoryGrid onSelectCategory={(cat) => onNavigateToProducts(cat)} />

      {/* 4. Full-Width Photographic Storytelling Showcase */}
      <FullWidthShowcase
        onExploreProducts={() => onNavigateToProducts('all')}
        onRequestPrice={() => onNavigateToProducts('all')}
      />

      {/* 5. Editorial Asymmetrical Product Ordering Showcase */}
      <EditorialProductShowcase
        products={products}
        settings={settings}
        onOpenDetails={onOpenDetails}
        onBuyNowDirect={onBuyNowDirect}
        onRequestNegotiationDirect={onRequestNegotiationDirect}
        onViewAll={() => onNavigateToProducts('all')}
      />

      {/* 6. Deep Navy 4-Step Ordering Workflow */}
      <HowItWorks />

      {/* 7. Soft Aqua Editorial Why Choose Us with Yard Photography */}
      <WhyChooseUs />

      {/* 8. Numbered Customer Experience Cards */}
      <GoogleReviewBadge settings={settings} />

      {/* 9. Multi-Proportion Editorial Photo Gallery */}
      <GallerySection />

      {/* 10. Final Photographic Call-To-Action */}
      <FinalCtaSection
        onExploreProducts={() => onNavigateToProducts('all')}
        onContactUs={() => (onNavigateToContact ? onNavigateToContact() : onNavigateToProducts('all'))}
      />
    </div>
  );
};
