import React, { useState, useEffect } from 'react';
import { Order, OrderItem, OrderStatus, AdminSettings, Negotiation } from '../types/index';
import { StorageService } from '../services/storageService';
import { useLanguage } from '../context/LanguageContext';
import { formatWhatsAppNumber, formatTelLink } from '../config/businessConfig';
import {
  Search,
  Truck,
  AlertCircle,
  MessageSquare,
  TrendingDown,
  ArrowRight,
  Package,
} from 'lucide-react';
import { NegotiationModal } from '../components/negotiation/NegotiationModal';

interface OrderTrackingPageProps {
  settings: AdminSettings;
  initialOrderId?: string;
  onNavigateToProducts: () => void;
}

const ALL_STATUS_STEPS: { key: OrderStatus; labelEn: string; labelTa: string }[] = [
  { key: 'NEW', labelEn: 'Order Received', labelTa: 'ஆர்டர் பெறப்பட்டது' },
  { key: 'NEGOTIATION_PENDING', labelEn: 'Price Review', labelTa: 'விலை பரிசீலனை' },
  { key: 'CONFIRMED', labelEn: 'Confirmed', labelTa: 'உறுதி செய்யப்பட்டது' },
  { key: 'PROCESSING', labelEn: 'In Production', labelTa: 'தயாரிப்பில்' },
  { key: 'READY', labelEn: 'Ready for Dispatch', labelTa: 'தயாராக உள்ளது' },
  { key: 'OUT_FOR_DELIVERY', labelEn: 'Out for Delivery', labelTa: 'டெலிவரிக்கு அனுப்பப்பட்டது' },
  { key: 'COMPLETED', labelEn: 'Delivered', labelTa: 'நிறைவடைந்தது' },
];

export const OrderTrackingPage: React.FC<OrderTrackingPageProps> = ({
  settings,
  initialOrderId,
  onNavigateToProducts,
}) => {
  const { t, isTamil } = useLanguage();
  const [searchQuery, setSearchQuery] = useState(initialOrderId || '');
  const [foundOrders, setFoundOrders] = useState<Order[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [selectedNegotiation, setSelectedNegotiation] = useState<Negotiation | null>(null);

  const performSearch = async (query: string) => {
    if (!query.trim()) return;
    setIsLoading(true);
    setHasSearched(true);

    try {
      const q = query.trim();
      const single = await StorageService.getOrderById(q);
      if (single) {
        setFoundOrders([single]);
      } else {
        const byPhone = await StorageService.getOrdersByPhone(q);
        setFoundOrders(byPhone);
      }
    } catch {
      setFoundOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      setSearchQuery(initialOrderId);
      performSearch(initialOrderId);
    }
  }, [initialOrderId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  const handleOpenNegotiation = async (orderId: string) => {
    const neg = await StorageService.getNegotiationByOrderId(orderId);
    if (neg) {
      setSelectedNegotiation(neg);
    }
  };

  return (
    <div className="bg-brand-grey min-h-full font-body">
      {/* Navy Top Band */}
      <div className="bg-brand-navy text-white border-b border-brand-navyLight">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 text-center space-y-3">
          <div className="w-12 h-12 rounded bg-brand-navyLight border border-brand-aqua/20 flex items-center justify-center mx-auto text-brand-aqua">
            <Truck className="w-6 h-6" />
          </div>
          <h1 className="type-section-title text-white">
            {t.trackOrderTitle}
          </h1>
          <p className="type-body text-brand-aqua/80 max-w-xl mx-auto">
            {t.trackOrderSub}
          </p>
        </div>
      </div>

      <div className="py-10 sm:py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchOrderPlaceholder}
                className="w-full pl-10 pr-4 py-3 rounded bg-white border border-brand-greyBorder text-brand-navy placeholder-brand-muted text-sm focus:border-brand-teal focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-sm transition-colors disabled:opacity-50"
            >
              {isLoading ? (isTamil ? 'தேடுகிறது...' : 'Checking...') : t.trackButton}
            </button>
          </div>
        </form>

        {!hasSearched && (
          <div className="max-w-xl mx-auto p-6 rounded bg-white border border-brand-greyBorder text-center space-y-3">
            <p className="text-xs text-brand-slate leading-relaxed">
              {isTamil
                ? 'ஆர்டர் எண் (உதாரணம்: SCW-2026-XXXX) அல்லது பதிவு செய்த 10-இலக்க மொபைல் எண்ணை உள்ளிட்டு நிலையைப் பார்க்கலாம்.'
                : 'Look up any standard or negotiated order using your Order ID (SCW-2026-XXXX) or the mobile number used at checkout.'}
            </p>
            <button
              type="button"
              onClick={onNavigateToProducts}
              className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-brand-teal hover:underline"
            >
              <Package className="w-3.5 h-3.5" />
              <span>{t.viewAllProducts}</span>
            </button>
          </div>
        )}

        {hasSearched && (
          <div className="space-y-6">
            {foundOrders.length === 0 ? (
              <div className="p-8 rounded bg-white border border-brand-greyBorder text-center space-y-3">
                <AlertCircle className="w-9 h-9 text-brand-teal mx-auto" />
                <h3 className="text-base font-heading font-bold text-brand-navy">
                  {t.orderNotFound}
                </h3>
                <p className="text-xs text-brand-muted max-w-sm mx-auto leading-relaxed">
                  {isTamil
                    ? 'ஆர்டர் எண் சரியாக உள்ளதா என சரிபார்க்கவும் அல்லது எங்களை நேரடியாக தொடர்பு கொள்ளவும்.'
                    : 'Double-check your Order ID or contact Star Cement Works team for quick assistance.'}
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3 font-heading">
                  <a
                    href={formatTelLink(settings.phonePrimary)}
                    className="px-4 py-2 rounded bg-brand-navy text-white text-xs font-semibold hover:bg-brand-teal transition-colors"
                  >
                    {t.callNow}: {settings.phonePrimary}
                  </a>
                  <button
                    type="button"
                    onClick={onNavigateToProducts}
                    className="px-4 py-2 rounded bg-brand-grey border border-brand-greyBorder text-brand-navy text-xs font-semibold hover:border-brand-navy"
                  >
                    {t.startShopping}
                  </button>
                </div>
              </div>
            ) : (
              foundOrders.map((order) => {
                const isCancelled = order.status === 'CANCELLED';
                const isNegotiating = order.status === 'NEGOTIATION_PENDING' || Boolean(order.negotiationId);

                const steps = isNegotiating
                  ? ALL_STATUS_STEPS
                  : ALL_STATUS_STEPS.filter((s) => s.key !== 'NEGOTIATION_PENDING');

                const rawStepIdx = steps.findIndex((s) => s.key === order.status);
                const currentStepIdx = rawStepIdx >= 0 ? rawStepIdx : 0;

                return (
                  <div
                    key={order.id}
                    className="p-6 sm:p-8 rounded bg-white border border-brand-greyBorder shadow-architectural space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-greyBorder pb-4">
                      <div>
                        <span className="text-[11px] font-semibold text-brand-muted block uppercase">
                          {t.orderIdLabel}
                        </span>
                        <span className="text-xl font-heading font-bold text-brand-navy font-mono tabular-nums">
                          {order.orderNumber}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] font-semibold text-brand-muted block uppercase">
                          {isTamil ? 'பதிவு செய்த நாள்' : 'Date'}
                        </span>
                        <span className="text-xs text-brand-navy font-semibold">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    {isNegotiating && (
                      <div className="p-4 rounded bg-brand-aquaTint border border-brand-aqua flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <TrendingDown className="w-5 h-5 text-brand-teal flex-shrink-0" />
                          <div>
                            <div className="text-sm font-heading font-bold text-brand-navy">
                              {order.status === 'CONFIRMED'
                                ? (isTamil ? 'விலை வெற்றிகரமாக உறுதி செய்யப்பட்டது' : 'Negotiated Price Confirmed & Locked')
                                : (isTamil ? 'விலை பேரம் பரிசீலனையில் உள்ளது' : 'Price Negotiation in Progress')}
                            </div>
                            <div className="text-xs text-brand-slate mt-0.5">
                              {order.status === 'CONFIRMED'
                                ? `${isTamil ? 'இறுதித் தொகை:' : 'Final Total:'} ₹${order.total?.toLocaleString('en-IN')}`
                                : (isTamil
                                    ? 'நிறுவனச் சலுகையைப் பார்த்து ஏற்கவும் அல்லது எதிர் விலை கோரவும்.'
                                    : 'Review business offer, submit counter-offer, or accept.')}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenNegotiation(order.id)}
                          className="w-full sm:w-auto px-4 py-2.5 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <span>{t.viewNegotiationPortal}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {!isCancelled ? (
                      <div className="space-y-4">
                        <div className="text-xs font-heading font-semibold text-brand-muted uppercase tracking-wider">
                          {isTamil ? 'ஆர்டர் நிலை முன்னேற்றம்' : 'Fulfillment Status'}
                        </div>

                        <div
                          className={`hidden sm:grid gap-2 relative ${
                            steps.length === 7 ? 'grid-cols-7' : 'grid-cols-6'
                          }`}
                        >
                          {steps.map((step, idx) => {
                            const isDone = idx <= currentStepIdx;
                            const isCurrent = idx === currentStepIdx;

                            return (
                              <div key={step.key} className="flex flex-col items-center text-center relative">
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all z-10 ${
                                    isCurrent
                                      ? 'bg-brand-teal text-white ring-4 ring-brand-aqua font-heading'
                                      : isDone
                                      ? 'bg-brand-navy text-white'
                                      : 'bg-brand-grey text-brand-muted border border-brand-greyBorder'
                                  }`}
                                >
                                  {isDone ? '✓' : idx + 1}
                                </div>
                                <span
                                  className={`text-[10px] mt-2 font-semibold leading-tight ${
                                    isCurrent
                                      ? 'text-brand-teal font-bold'
                                      : isDone
                                      ? 'text-brand-navy'
                                      : 'text-brand-muted'
                                  }`}
                                >
                                  {isTamil ? step.labelTa : step.labelEn}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="sm:hidden p-4 rounded bg-brand-grey/60 border border-brand-greyBorder flex items-center justify-between">
                          <div>
                            <div className="text-[11px] text-brand-muted">{t.orderStatusLabel}:</div>
                            <div className="text-sm font-heading font-bold text-brand-teal">
                              {isTamil
                                ? steps[currentStepIdx]?.labelTa || order.status
                                : steps[currentStepIdx]?.labelEn || order.status}
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded bg-brand-aquaTint text-brand-navy text-xs font-heading font-bold tabular-nums">
                            {isTamil
                              ? `படி ${currentStepIdx + 1} / ${steps.length}`
                              : `Step ${currentStepIdx + 1} of ${steps.length}`}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded bg-brand-grey border border-brand-greyBorder text-brand-navy text-xs font-bold">
                        {isTamil ? 'இந்த ஆர்டர் ரத்து செய்யப்பட்டுள்ளது.' : 'This order has been cancelled.'}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-brand-greyBorder text-xs">
                      <div className="space-y-2">
                        <div className="font-heading font-semibold text-brand-muted uppercase tracking-wider text-[11px]">
                          {isTamil ? 'பொருட்கள்' : 'Ordered Items'}
                        </div>
                        <div className="space-y-1.5">
                          {order.items.map((item: OrderItem, idx: number) => (
                            <div key={idx} className="flex justify-between text-brand-slate">
                              <span>
                                {isTamil && item.productNameTamil ? item.productNameTamil : item.productName} × {item.quantity}
                              </span>
                              <span className="font-heading font-bold text-brand-navy tabular-nums">
                                {item.unitPrice ? `₹${(item.unitPrice * item.quantity).toLocaleString('en-IN')}` : 'Quote'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="font-heading font-semibold text-brand-muted uppercase tracking-wider text-[11px]">
                          {isTamil ? 'டெலிவரி விபரம்' : 'Delivery Details'}
                        </div>
                        <div className="text-brand-slate space-y-0.5">
                          <div className="font-heading font-bold text-brand-navy">{order.customer.fullName}</div>
                          <div>{isTamil ? 'மொபைல்:' : 'Mobile:'} {order.customer.mobile}</div>
                          <div>
                            {order.customer.deliveryType === 'delivery'
                              ? `${isTamil ? 'தளம்:' : 'Site:'} ${order.customer.address}, ${order.customer.area ? order.customer.area + ', ' : ''}${order.customer.city}`
                              : (isTamil ? 'கடையில் நேரில் பெறுதல் (திண்டுக்கல்)' : 'Shop Pickup (Dindigul)')}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-brand-greyBorder flex flex-wrap gap-3 font-heading">
                      <a
                        href={`https://wa.me/${formatWhatsAppNumber(
                          settings.whatsappNumber
                        )}?text=${encodeURIComponent(`Hello Star Cement Works, I am checking status for Order ID: ${order.orderNumber}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded bg-brand-teal hover:bg-brand-tealDark text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{isTamil ? 'வாட்ஸ்அப்பில் விசாரிக்க' : 'WhatsApp Support'}</span>
                      </a>

                      <a
                        href={formatTelLink(settings.phonePrimary)}
                        className="px-4 py-2 rounded bg-brand-navy hover:bg-brand-navyLight text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <span>{t.callNow}</span>
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        <NegotiationModal
          negotiation={selectedNegotiation}
          settings={settings}
          onClose={() => setSelectedNegotiation(null)}
          onNegotiationUpdated={() => {
            performSearch(searchQuery);
            if (selectedNegotiation) {
              StorageService.getNegotiationById(selectedNegotiation.id).then((updated) => {
                setSelectedNegotiation(updated);
              });
            }
          }}
        />
      </div>
    </div>
  );
};
