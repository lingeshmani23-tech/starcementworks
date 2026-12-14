import React, { useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { CartItem } from '../../types';
import { SafeImage } from '../common/SafeImage';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Truck,
  Store,
  ShoppingBag,
  MapPin,
} from 'lucide-react';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
  onNavigateToProducts: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  onProceedToCheckout,
  onNavigateToProducts,
}) => {
  const { t, isTamil } = useLanguage();
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    totalItemsCount,
    hasCustomPricing,
    deliveryType,
    setDeliveryType,
    selectedBranch,
    openBranchModal,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={t.cartTitle}
    >
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-brand-navyDark/70 transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-md bg-white border-l border-brand-greyBorder shadow-elevated flex flex-col justify-between">
          {/* Header */}
          <div className="px-5 py-4 bg-brand-navy text-white flex items-center justify-between border-b border-brand-navyLight">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-brand-navyLight text-brand-aqua">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-heading font-bold tracking-tight">{t.cartTitle}</h2>
                <span className="text-xs text-brand-aqua/75 font-body tabular-nums">
                  {totalItemsCount} {totalItemsCount === 1 ? t.item : t.items}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              aria-label="Close shopping cart"
              className="p-2 rounded text-brand-aqua/75 hover:text-white hover:bg-brand-navyLight transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 flex-1 overflow-y-auto space-y-4 bg-white">
            {items.length === 0 ? (
              <div className="py-16 text-center space-y-4 font-body">
                <div className="w-12 h-12 rounded bg-brand-grey flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-6 h-6 text-brand-teal" />
                </div>
                <h3 className="text-base font-heading font-bold text-brand-navy">{t.cartEmpty}</h3>
                <p className="text-sm text-brand-muted max-w-xs mx-auto leading-relaxed">{t.cartEmptySub}</p>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    onNavigateToProducts();
                  }}
                  className="px-5 py-2.5 rounded bg-brand-teal text-white text-xs font-heading font-semibold hover:bg-brand-tealDark transition-colors"
                >
                  {t.startShopping}
                </button>
              </div>
            ) : (
              <>
                <div className="p-3 rounded bg-brand-grey border border-brand-greyBorder flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin className="w-4 h-4 text-brand-teal flex-shrink-0" />
                    <div className="truncate font-semibold text-brand-navy">
                      {isTamil ? selectedBranch.nameTamil : selectedBranch.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      openBranchModal();
                    }}
                    className="text-brand-teal font-semibold hover:underline flex-shrink-0"
                  >
                    {isTamil ? 'மாற்று' : 'Change'}
                  </button>
                </div>

                <div className="space-y-3">
                  {items.map((item: CartItem) => {
                    const price = item.selectedVariant?.price ?? item.product.price;
                    const hasItemPrice = price !== undefined && price !== null;

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded bg-brand-grey/60 border border-brand-greyBorder flex gap-3.5 text-xs"
                      >
                        <SafeImage
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-16 h-16 rounded object-cover bg-white border border-brand-greyBorder flex-shrink-0"
                        />

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="font-heading font-bold text-brand-navy truncate text-sm">
                              {isTamil ? item.product.nameTamil : item.product.name}
                            </div>
                            {item.selectedVariant && (
                              <div className="text-[11px] text-brand-muted font-medium mt-0.5">
                                {isTamil && item.selectedVariant.nameTamil
                                  ? item.selectedVariant.nameTamil
                                  : item.selectedVariant.name}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-2.5">
                            <div className="flex items-center rounded bg-white border border-brand-greyBorder p-0.5">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="p-1.5 text-brand-muted hover:text-brand-navy"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center font-semibold text-brand-navy text-xs tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="p-1.5 text-brand-muted hover:text-brand-navy"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="text-right font-heading font-bold text-brand-navy text-sm tabular-nums">
                              {hasItemPrice ? (
                                `₹${((price || 0) * item.quantity).toLocaleString('en-IN')}`
                              ) : (
                                <span className="text-xs text-brand-teal font-semibold">
                                  {isTamil ? 'விலை கேட்க' : 'Quote'}
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label={`Remove ${item.product.name}`}
                              className="p-1.5 text-brand-muted hover:text-brand-navy transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3.5 rounded bg-brand-grey/60 border border-brand-greyBorder space-y-2.5">
                  <span className="text-[11px] font-heading font-semibold text-brand-muted uppercase tracking-wider block">
                    {t.deliveryTypeLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs font-semibold font-body">
                    <button
                      type="button"
                      onClick={() => setDeliveryType('delivery')}
                      className={`p-2.5 rounded flex items-center justify-center gap-1.5 border transition-colors ${deliveryType === 'delivery'
                        ? 'bg-brand-navy text-white border-brand-navy'
                        : 'bg-white text-brand-slate border-brand-greyBorder hover:border-brand-navy'
                        }`}
                    >
                      <Truck className="w-3.5 h-3.5 text-brand-teal" />
                      <span>{isTamil ? 'தள டெலிவரி' : 'Site Delivery'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryType('pickup')}
                      className={`p-2.5 rounded flex items-center justify-center gap-1.5 border transition-colors ${deliveryType === 'pickup'
                        ? 'bg-brand-navy text-white border-brand-navy'
                        : 'bg-white text-brand-slate border-brand-greyBorder hover:border-brand-navy'
                        }`}
                    >
                      <Store className="w-3.5 h-3.5 text-brand-teal" />
                      <span>{isTamil ? 'கடை பிக்கப்' : 'Shop Pickup'}</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="p-5 bg-brand-grey border-t border-brand-greyBorder space-y-4 font-body">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-brand-muted">
                  <span>{t.subtotal}</span>
                  <span className="text-brand-navy font-bold font-heading tabular-nums">
                    {hasCustomPricing ? t.priceToConfirm : `₹${subtotal.toLocaleString('en-IN')}`}
                  </span>
                </div>

                <div className="flex justify-between text-brand-muted">
                  <span>{t.deliveryCharge}</span>
                  <span className="text-brand-slate font-medium">
                    {deliveryType === 'pickup'
                      ? (isTamil ? 'இலவசம் (நேரில் பெறுதல்)' : 'Free (Pickup)')
                      : (isTamil ? 'அனுப்பும்போது உறுதி செய்யப்படும்' : 'Confirmed upon dispatch')}
                  </span>
                </div>

                <div className="pt-2 border-t border-brand-greyBorder flex justify-between items-baseline text-sm font-heading font-bold text-brand-navy">
                  <span>{t.total}</span>
                  <span className="text-brand-teal text-lg tabular-nums">
                    {hasCustomPricing ? t.priceToConfirm : `₹${subtotal.toLocaleString('en-IN')}`}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    onProceedToCheckout();
                  }}
                  className="w-full py-3 px-4 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{t.proceedToCheckout}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    onNavigateToProducts();
                  }}
                  className="w-full py-2.5 px-4 rounded bg-white border border-brand-greyBorder text-brand-navy hover:border-brand-navy font-heading font-semibold text-xs transition-colors text-center"
                >
                  {isTamil ? 'மேலும் பொருட்களை சேர்க்க' : 'Continue Shopping'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
