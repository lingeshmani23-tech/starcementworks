import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { AdminSettings } from '../../types';
import { formatTelLink } from '../../config/businessConfig';
import { BrandLogo } from './BrandLogo';
import {
  ShoppingCart,
  Phone,
  Search,
  Menu,
  X,
  Lock,
  ChevronRight,
  ChevronDown,
  MapPin,
} from 'lucide-react';

interface NavbarProps {
  settings: AdminSettings;
  activePage: string;
  setActivePage: (page: string) => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  activePage,
  setActivePage,
  onOpenSearch,
}) => {
  const { language, setLanguage, t, isTamil } = useLanguage();
  const { totalItemsCount, setIsCartOpen, selectedBranch, openBranchModal } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: t.navHome },
    { id: 'products', label: isTamil ? 'பொருட்கள்' : 'Products' },
    { id: 'branches', label: isTamil ? 'கிளைகள்' : 'Yards' },
    { id: 'track', label: t.navTrackOrder },
    { id: 'about', label: t.navAbout },
    { id: 'contact', label: t.navContact },
  ];

  const handleOrderNowClick = () => {
    setActivePage('products');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-brand-navy border-b border-brand-navyLight">
      {/* Top Corporate Utility Strip */}
      <div className="bg-brand-navyDark border-b border-brand-navyLight">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3 text-xs text-brand-aqua/90">
          {/* Active Branch Selector */}
          <button
            type="button"
            onClick={openBranchModal}
            className="flex items-center gap-2 min-w-0 text-left hover:text-white transition-colors group"
            title="Select Dindigul Branch"
          >
            <MapPin className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
            <span className="hidden sm:inline text-brand-aqua/65">{isTamil ? 'கிளை:' : 'Yard:'}</span>
            <span className="font-medium text-white group-hover:text-brand-aqua transition-colors truncate max-w-[180px] sm:max-w-none">
              {isTamil ? selectedBranch.nameTamil : selectedBranch.name}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-brand-aqua/65 group-hover:text-brand-aqua flex-shrink-0" />
          </button>

          {/* Right Utility Info: Direct Phone & Language Switcher */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <a
              href={formatTelLink(selectedBranch.phone || settings.phonePrimary)}
              className="hidden sm:inline-flex items-center gap-1.5 text-brand-aqua hover:text-white font-medium transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-brand-teal" />
              <span>{selectedBranch.phone || settings.phonePrimary}</span>
            </a>

            <div
              className="flex items-center rounded bg-brand-navy border border-brand-navyLight p-0.5 text-[11px]"
              role="group"
              aria-label="Language selector"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2 py-0.5 rounded-[3px] font-semibold transition-colors ${language === 'en'
                  ? 'bg-brand-teal text-white'
                  : 'text-brand-aqua/70 hover:text-white'
                  }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ta')}
                className={`px-2 py-0.5 rounded-[3px] font-semibold transition-colors ${language === 'ta'
                  ? 'bg-brand-teal text-white'
                  : 'text-brand-aqua/70 hover:text-white'
                  }`}
              >
                தமிழ்
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[74px] gap-4">
          <button
            type="button"
            onClick={() => setActivePage('home')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal rounded"
          >
            <BrandLogo theme="dark" size="md" showTamil={true} />
          </button>

          {/* Desktop Pill Navigation Container */}
          <nav
            className="hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full bg-brand-navyLight/80 border border-brand-aqua/15"
            aria-label="Primary navigation"
          >
            {navLinks.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  type="button"
                  key={link.id}
                  onClick={() => setActivePage(link.id)}
                  className={`type-nav px-4 py-1.5 rounded-full tracking-wide whitespace-nowrap transition-colors ${isActive
                    ? 'bg-brand-teal text-white'
                    : 'text-brand-aqua/80 hover:text-white hover:bg-brand-navy/60'
                    }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Compact Tablet Navigation */}
          <nav
            className="hidden md:flex lg:hidden items-center gap-1 px-1.5 py-1 rounded-full bg-brand-navyLight/80 border border-brand-aqua/15"
            aria-label="Primary navigation"
          >
            {navLinks.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  type="button"
                  key={link.id}
                  onClick={() => setActivePage(link.id)}
                  className={`type-nav px-2.5 py-1 rounded-full whitespace-nowrap transition-colors ${isActive
                    ? 'bg-brand-teal text-white'
                    : 'text-brand-aqua/80 hover:text-white'
                    }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3 font-heading">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search product catalog"
              className="p-2 text-brand-aqua/80 hover:text-white hover:bg-brand-navyLight rounded transition-colors"
              title="Search Catalog"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open shopping cart with ${totalItemsCount} items`}
              className="relative p-2 bg-brand-navyLight hover:bg-brand-teal/25 border border-brand-aqua/20 text-white rounded transition-colors flex items-center"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-[18px] h-[18px] text-brand-aqua" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-brand-teal text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                  {totalItemsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleOrderNowClick}
              className="hidden sm:inline-flex items-center justify-center min-h-[38px] px-4 py-2 rounded bg-brand-teal hover:bg-brand-tealDark text-white type-btn tracking-wide whitespace-nowrap transition-colors"
            >
              {t.orderNow}
            </button>

            <button
              type="button"
              onClick={() => setActivePage('admin')}
              aria-label="Admin Portal"
              className={`p-2 rounded transition-colors ${activePage === 'admin'
                ? 'text-brand-aqua bg-brand-navyLight'
                : 'text-brand-aqua/60 hover:text-white hover:bg-brand-navyLight'
                }`}
              title="Admin Portal"
            >
              <Lock className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-brand-aqua hover:text-white hover:bg-brand-navyLight rounded"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-brand-navyDark border-b border-brand-navyLight px-4 pt-3 pb-6 space-y-3 animate-slide-down">
          <div className="p-3 rounded bg-brand-navy border border-brand-navyLight flex items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <div className="text-[10px] text-brand-aqua/70 font-semibold uppercase tracking-wider">
                {isTamil ? 'தேர்ந்தெடுத்த கிளை' : 'Selected Yard'}
              </div>
              <div className="font-heading font-semibold text-white truncate mt-0.5">
                {isTamil ? selectedBranch.nameTamil : selectedBranch.name}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openBranchModal();
              }}
              className="px-3 py-1.5 rounded bg-brand-teal text-white text-[11px] font-semibold flex-shrink-0"
            >
              {isTamil ? 'மாற்று' : 'Change'}
            </button>
          </div>

          <div className="space-y-1">
            {navLinks.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  type="button"
                  key={link.id}
                  onClick={() => {
                    setActivePage(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded text-sm font-medium transition-colors flex items-center justify-between ${isActive
                    ? 'bg-brand-teal text-white'
                    : 'text-brand-aqua/85 hover:bg-brand-navyLight hover:text-white'
                    }`}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-brand-navyLight grid grid-cols-2 gap-2 font-heading">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleOrderNowClick();
              }}
              className="py-2.5 px-3 rounded bg-brand-teal text-white text-center font-semibold text-xs"
            >
              {t.orderNow}
            </button>

            <a
              href={formatTelLink(selectedBranch.phone || settings.phonePrimary)}
              className="py-2.5 px-3 rounded bg-brand-navyLight text-white text-center text-xs font-medium flex items-center justify-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-brand-aqua" />
              <span>{t.callNow}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
