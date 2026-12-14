import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { AdminSettings } from '../../types';
import { formatWhatsAppNumber, formatTelLink } from '../../config/businessConfig';
import {
  Home,
  Package,
  ShoppingCart,
  Store,
  Truck,
  Phone,
  MessageSquare,
} from 'lucide-react';

interface MobileNavProps {
  settings: AdminSettings;
  activePage: string;
  setActivePage: (page: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  settings,
  activePage,
  setActivePage,
}) => {
  const { t, isTamil } = useLanguage();
  const { totalItemsCount, setIsCartOpen, selectedBranch } = useCart();

  const navItems = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'products', label: isTamil ? 'பொருட்கள்' : 'Catalog', icon: Package },
    { id: 'branches', label: isTamil ? 'கிளைகள்' : 'Yards', icon: Store },
    { id: 'track', label: isTamil ? 'ஆர்டர்' : 'Track', icon: Truck },
  ];

  const showFloatingContact = activePage !== 'checkout' && activePage !== 'admin';

  return (
    <>
      {showFloatingContact && (
        <div className="md:hidden fixed bottom-20 right-4 z-30 flex flex-col gap-2">
          <a
            href={formatTelLink(selectedBranch.phone || settings.phonePrimary)}
            aria-label="Call Star Cement Works"
            className="w-11 h-11 rounded bg-brand-navy text-white shadow-elevated flex items-center justify-center border border-brand-aqua/30"
            title="Call Star Cement Works"
          >
            <Phone className="w-4 h-4 text-brand-aqua" />
          </a>

          <a
            href={`https://wa.me/${formatWhatsAppNumber(selectedBranch.whatsapp || settings.whatsappNumber)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="w-11 h-11 rounded bg-brand-teal text-white shadow-elevated flex items-center justify-center"
            title="Chat on WhatsApp"
          >
            <MessageSquare className="w-4 h-4" />
          </a>
        </div>
      )}

      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-brand-navy border-t border-brand-navyLight px-2 py-1.5 flex items-center justify-around text-[10px]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                setActivePage(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center py-1 px-2.5 rounded transition-colors ${isActive
                ? 'text-brand-aqua font-semibold'
                : 'text-brand-aqua/60 hover:text-white font-medium'
                }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-brand-teal' : 'text-brand-aqua/60'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center py-1 px-2.5 rounded text-brand-aqua/75 hover:text-white relative font-medium"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5 mb-0.5 text-brand-aqua" />
            {totalItemsCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-brand-teal text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
                {totalItemsCount}
              </span>
            )}
          </div>
          <span>{t.cart}</span>
        </button>
      </nav>
    </>
  );
};
