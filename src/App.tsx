import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Product, ProductVariant, ProductCategory, AdminSettings, Order, Negotiation } from './types';
import { StorageService } from './services/storageService';
import { DEFAULT_BUSINESS_CONFIG } from './config/businessConfig';
import { LanguageProvider } from './context/LanguageContext';
import { CartProvider, useCart } from './context/CartContext';
import { Navbar } from './components/common/Navbar';
import { MobileNav } from './components/common/MobileNav';
import { Footer } from './components/common/Footer';
import { PolicyModals, PolicyType } from './components/common/PolicyModals';
import { CartDrawer } from './components/cart/CartDrawer';
import { ProductModal } from './components/products/ProductModal';
import { BranchSelectionModal } from './components/branches/BranchSelectionModal';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary routes for faster initial page load
const ProductsPage = lazy(() => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const BranchesPage = lazy(() => import('./pages/BranchesPage').then((m) => ({ default: m.BranchesPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const OrderSuccessPage = lazy(() => import('./pages/OrderSuccessPage').then((m) => ({ default: m.OrderSuccessPage })));
const OrderTrackingPage = lazy(() => import('./pages/OrderTrackingPage').then((m) => ({ default: m.OrderTrackingPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

const PageLoader: React.FC = () => (
  <div className="py-24 flex items-center justify-center bg-brand-grey">
    <div className="w-7 h-7 rounded-full border-2 border-brand-greyBorder border-t-brand-teal animate-spin" aria-label="Loading page" />
  </div>
);

const MainApp: React.FC = () => {
  const [activePage, setActivePage] = useState<string>('home');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<AdminSettings>(DEFAULT_BUSINESS_CONFIG);
  const [selectedModalProduct, setSelectedModalProduct] = useState<Product | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyType>(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [lastNegotiation, setLastNegotiation] = useState<Negotiation | undefined>(undefined);
  const [trackOrderId, setTrackOrderId] = useState<string | undefined>(undefined);

  const { addToCart, setIsCartOpen, setOrderType, setExpectedUnitPrice } = useCart();

  // Load initial settings and products
  const refreshData = async () => {
    try {
      const [fetchedSettings, fetchedProducts] = await Promise.all([
        StorageService.getSettings(),
        StorageService.getProducts(),
      ]);
      setSettings(fetchedSettings);
      setProducts(fetchedProducts);
    } catch (err) {
      console.error('Error fetching initial data:', err);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const navigateTo = (page: string) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToProducts = (category: ProductCategory | 'all' = 'all') => {
    setSelectedCategory(category);
    navigateTo('products');
  };

  const handleBuyNowDirect = (product: Product, variant?: ProductVariant, quantity: number = 1) => {
    setOrderType('standard');
    setIsCartOpen(false);
    addToCart(product, variant, quantity, false);
    navigateTo('checkout');
  };

  const handleRequestNegotiationDirect = (product: Product, variant?: ProductVariant, quantity: number = 1) => {
    setOrderType('negotiation');
    setIsCartOpen(false);
    if (variant?.price || product.price) {
      const base = variant?.price ?? product.price ?? 400;
      setExpectedUnitPrice(Math.round(base * 0.9).toString());
    }
    addToCart(product, variant, quantity, false);
    navigateTo('checkout');
  };

  const handleOrderSuccess = (order: Order, negotiation?: Negotiation) => {
    setLastPlacedOrder(order);
    setLastNegotiation(negotiation);
    navigateTo('order-success');
  };

  const handleTrackOrderFromSuccess = (orderId: string) => {
    setTrackOrderId(orderId);
    navigateTo('track');
  };

  return (
    <div className="min-h-screen bg-brand-grey text-brand-navy flex flex-col font-sans selection:bg-brand-teal selection:text-white pb-16 md:pb-0">
      {/* Top Navbar */}
      <Navbar
        settings={settings}
        activePage={activePage}
        setActivePage={navigateTo}
        onOpenSearch={() => navigateTo('products')}
      />

      {/* Main Page View Content */}
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          {activePage === 'home' && (
            <HomePage
              products={products}
              settings={settings}
              onNavigateToProducts={handleNavigateToProducts}
              onNavigateToContact={() => navigateTo('contact')}
              onOpenDetails={(p) => setSelectedModalProduct(p)}
              onBuyNowDirect={handleBuyNowDirect}
              onRequestNegotiationDirect={handleRequestNegotiationDirect}
            />
          )}

          {activePage === 'products' && (
            <ProductsPage
              products={products}
              settings={settings}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onOpenDetails={(p) => setSelectedModalProduct(p)}
              onBuyNowDirect={handleBuyNowDirect}
              onRequestNegotiationDirect={handleRequestNegotiationDirect}
            />
          )}

          {activePage === 'branches' && (
            <BranchesPage
              onNavigateToProducts={() => handleNavigateToProducts('all')}
            />
          )}

          {activePage === 'checkout' && (
            <CheckoutPage
              settings={settings}
              onOrderSuccess={handleOrderSuccess}
              onBackToProducts={() => handleNavigateToProducts('all')}
            />
          )}

          {activePage === 'order-success' && lastPlacedOrder && (
            <OrderSuccessPage
              order={lastPlacedOrder}
              negotiation={lastNegotiation}
              settings={settings}
              onContinueShopping={() => handleNavigateToProducts('all')}
              onTrackOrder={handleTrackOrderFromSuccess}
            />
          )}

          {activePage === 'track' && (
            <OrderTrackingPage
              settings={settings}
              initialOrderId={trackOrderId}
              onNavigateToProducts={() => handleNavigateToProducts('all')}
            />
          )}

          {activePage === 'about' && (
            <AboutPage
              settings={settings}
              onNavigateToProducts={() => handleNavigateToProducts('all')}
            />
          )}

          {activePage === 'contact' && (
            <ContactPage
              settings={settings}
              onNavigateToProducts={() => handleNavigateToProducts('all')}
            />
          )}

          {activePage === 'admin' && (
            <AdminPage
              settings={settings}
              onSettingsUpdated={(newCfg) => setSettings(newCfg)}
            />
          )}
        </Suspense>
      </main>

      {/* Slide-in Quick Cart Drawer */}
      <CartDrawer
        onProceedToCheckout={() => navigateTo('checkout')}
        onNavigateToProducts={() => handleNavigateToProducts('all')}
      />

      {/* Global Branch Selection Modal */}
      <BranchSelectionModal />

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedModalProduct}
        settings={settings}
        onClose={() => setSelectedModalProduct(null)}
        onBuyNowDirect={handleBuyNowDirect}
        onRequestNegotiationDirect={handleRequestNegotiationDirect}
      />

      {/* Policy Modals */}
      <PolicyModals
        activePolicy={activePolicy}
        onClose={() => setActivePolicy(null)}
      />

      {/* Footer */}
      <Footer
        settings={settings}
        setActivePage={navigateTo}
        onSelectCategory={handleNavigateToProducts}
        onOpenPolicy={(policy) => setActivePolicy(policy)}
      />

      {/* Mobile Fixed Bottom Navigation Bar & Floating Actions */}
      <MobileNav
        settings={settings}
        activePage={activePage}
        setActivePage={navigateTo}
      />
    </div>
  );
};

export function App() {
  return (
    <LanguageProvider>
      <CartProvider>
        <MainApp />
      </CartProvider>
    </LanguageProvider>
  );
}

export default App;
