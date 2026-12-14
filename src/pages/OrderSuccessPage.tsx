import React, { useState, useEffect } from 'react';
import { Order, OrderItem, AdminSettings, Negotiation } from '../types/index';
import { StorageService } from '../services/storageService';
import { useLanguage } from '../context/LanguageContext';
import {
  formatWhatsAppNumber,
  generateWhatsAppOrderMessage,
  generateWhatsAppNegotiationMessage,
} from '../config/businessConfig';
import {
  CheckCircle2,
  MessageSquare,
  Store,
  MapPin,
  FileText,
  ArrowRight,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import { NegotiationModal } from '../components/negotiation/NegotiationModal';

interface OrderSuccessPageProps {
  order: Order;
  negotiation?: Negotiation;
  settings: AdminSettings;
  onTrackOrder: (orderId: string) => void;
  onContinueShopping: () => void;
}

export const OrderSuccessPage: React.FC<OrderSuccessPageProps> = ({
  order,
  negotiation,
  settings,
  onTrackOrder,
  onContinueShopping,
}) => {
  const { t, isTamil } = useLanguage();
  const [isNegModalOpen, setIsNegModalOpen] = useState(false);
  const [activeNegotiation, setActiveNegotiation] = useState<Negotiation | undefined>(negotiation);
  const [activeOrder, setActiveOrder] = useState<Order>(order);

  useEffect(() => {
    setActiveNegotiation(negotiation);
    setActiveOrder(order);
    setIsNegModalOpen(false);
  }, [order, negotiation]);

  const isNegotiationOrder =
    activeOrder.isNegotiated || activeOrder.status === 'NEGOTIATION_PENDING';

  const whatsappMessage = isNegotiationOrder && activeNegotiation
    ? generateWhatsAppNegotiationMessage(activeNegotiation)
    : generateWhatsAppOrderMessage(activeOrder);

  const whatsappUrl = `https://wa.me/${formatWhatsAppNumber(
    settings.whatsappNumber
  )}?text=${encodeURIComponent(whatsappMessage)}`;

  const handleNegotiationUpdated = async () => {
    if (activeNegotiation) {
      const [refreshedNeg, refreshedOrder] = await Promise.all([
        StorageService.getNegotiationById(activeNegotiation.id),
        StorageService.getOrderById(activeOrder.id),
      ]);
      if (refreshedNeg) setActiveNegotiation(refreshedNeg);
      if (refreshedOrder) setActiveOrder(refreshedOrder);
    }
  };

  return (
    <div className="bg-brand-grey min-h-full py-10 sm:py-14 font-body animate-fade-in">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded bg-brand-navy text-brand-aqua flex items-center justify-center mx-auto">
            {isNegotiationOrder ? <TrendingDown className="w-8 h-8" /> : <CheckCircle2 className="w-8 h-8" />}
          </div>

          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-[3px] bg-brand-navy text-brand-aqua text-[11px] font-heading font-semibold tracking-wider uppercase">
              {isNegotiationOrder
                ? (isTamil ? 'விலை பேச்சுவார்த்தைக் கோரிக்கை' : 'Price Negotiation Request')
                : (isTamil ? 'ஆர்டர் உறுதி செய்யப்பட்டது' : 'Order Confirmed')}
            </span>
            <h1 className="type-section-title text-brand-navy">
              {isNegotiationOrder
                ? (isTamil ? 'விலைக் கோரிக்கை வெற்றிகரமாக பதிவு செய்யப்பட்டது!' : 'Price Negotiation Request Received')
                : t.orderSuccessTitle}
            </h1>
            <p className="type-body text-brand-slate max-w-md mx-auto">
              {isNegotiationOrder
                ? (isTamil
                    ? 'உங்கள் கோரிக்கை ஸ்டார் சிமெண்ட் ஒர்க்ஸ் அட்மின் பார்வைக்கு அனுப்பப்பட்டுள்ளது. விரைவில் சலுகை விலை வழங்கப்படும்.'
                    : 'Your request has been registered. Star Cement Works will review and submit their best bulk price offer.')
                : t.orderSuccessSub}
            </p>
          </div>
        </div>

        {/* WhatsApp Dispatch Box */}
        <div className="p-6 rounded bg-white border border-brand-greyBorder space-y-5 text-center shadow-architectural">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-brand-muted uppercase tracking-wider">
              {t.orderIdLabel}
            </div>
            <div className="text-2xl sm:text-3xl font-heading font-bold text-brand-navy font-mono tabular-nums">
              {activeOrder.orderNumber}
            </div>
          </div>

          <div className="p-4 rounded bg-brand-aquaTint border border-brand-aqua text-xs text-brand-navy text-left flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-heading font-bold text-brand-navy mb-0.5">
                {isTamil ? 'அதிவிரைவு வாட்ஸ்அப் உறுதிப்படுத்தல்' : 'Instant WhatsApp Dispatch'}
              </div>
              <p className="leading-relaxed text-brand-slate">{t.sendToWhatsAppDesc}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-6 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{isNegotiationOrder ? t.sendNegotiationWhatsApp : t.sendToWhatsApp}</span>
            </a>

            {isNegotiationOrder && activeNegotiation && (
              <button
                type="button"
                onClick={() => setIsNegModalOpen(true)}
                className="w-full py-3 px-6 rounded bg-brand-navy hover:bg-brand-navyLight text-white font-heading font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <TrendingDown className="w-4 h-4 text-brand-aqua" />
                <span>{t.viewNegotiationPortal}</span>
              </button>
            )}
          </div>
        </div>

        {/* Receipt */}
        <div className="p-6 sm:p-8 rounded bg-white border border-brand-greyBorder space-y-6">
          <div className="flex items-center justify-between border-b border-brand-greyBorder pb-4">
            <div className="flex items-center gap-2 text-sm font-heading font-bold text-brand-navy">
              <FileText className="w-4 h-4 text-brand-teal" />
              <span>{isTamil ? 'ஆர்டர் விபரம்' : 'Order Receipt & Specs'}</span>
            </div>

            <span className="text-xs text-brand-muted">
              {new Date(activeOrder.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </div>

          <div className="space-y-2.5">
            {activeOrder.items.map((item: OrderItem, idx: number) => (
              <div
                key={idx}
                className="p-3.5 rounded bg-brand-grey/50 border border-brand-greyBorder flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-heading font-bold text-brand-navy">
                    {isTamil && item.productNameTamil ? item.productNameTamil : item.productName}
                  </div>
                  {item.variantSpecs && (
                    <div className="text-[11px] text-brand-teal font-medium mt-0.5">
                      {item.variantSpecs}
                    </div>
                  )}
                  <div className="text-[11px] text-brand-muted mt-0.5">
                    {isTamil ? 'எண்ணிக்கை:' : 'Qty:'} {item.quantity}
                  </div>
                </div>

                <div className="text-right font-heading font-bold text-brand-navy text-sm tabular-nums">
                  {item.unitPrice ? (
                    `₹${(item.unitPrice * item.quantity).toLocaleString('en-IN')}`
                  ) : (
                    <span className="text-brand-teal text-xs">{isTamil ? 'விலை கேட்க' : 'Quote'}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-4 border-t border-brand-greyBorder text-xs">
            <div className="flex justify-between text-brand-muted">
              <span>{t.subtotal}</span>
              <span className="text-brand-navy font-bold font-heading tabular-nums">
                {activeOrder.subtotal ? `₹${activeOrder.subtotal.toLocaleString('en-IN')}` : t.tbcByTeam}
              </span>
            </div>

            <div className="flex justify-between text-brand-muted">
              <span>{t.deliveryCharge}</span>
              <span className="text-brand-slate font-medium">
                {activeOrder.customer.deliveryType === 'pickup'
                  ? (isTamil ? 'இலவசம் (கடை பிக்கப்)' : 'Free (Shop Pickup)')
                  : (isTamil ? 'தொலைவை பொறுத்து உறுதி செய்யப்படும்' : 'To be confirmed by Star Cement Works')}
              </span>
            </div>

            <div className="pt-3 border-t border-brand-greyBorder flex justify-between items-baseline text-base font-heading font-bold text-brand-navy">
              <span>{t.total}</span>
              <span className="text-brand-teal text-xl tabular-nums">
                {activeOrder.status === 'NEGOTIATION_PENDING'
                  ? (isTamil ? 'பேச்சுவார்த்தையில்' : 'Under Negotiation')
                  : activeOrder.total
                  ? `₹${activeOrder.total.toLocaleString('en-IN')}`
                  : t.tbcByTeam}
              </span>
            </div>
          </div>

          <div className="p-4 rounded bg-brand-grey/50 border border-brand-greyBorder text-xs space-y-1.5">
            <div className="font-heading font-bold text-brand-navy uppercase tracking-wider text-[11px]">
              {t.customerDetails}
            </div>
            <div className="text-brand-slate space-y-1">
              <div className="font-bold text-brand-navy font-heading">{activeOrder.customer.fullName}</div>
              <div>{isTamil ? 'மொபைல்:' : 'Mobile:'} {activeOrder.customer.mobile}</div>
              {activeOrder.customer.deliveryType === 'delivery' ? (
                <div className="flex items-start gap-1.5 pt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-teal flex-shrink-0 mt-0.5" />
                  <span>
                    {activeOrder.customer.address}, {activeOrder.customer.area ? activeOrder.customer.area + ', ' : ''}
                    {activeOrder.customer.city} - {activeOrder.customer.pincode}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 pt-0.5">
                  <Store className="w-3.5 h-3.5 text-brand-teal" />
                  <span>{isTamil ? 'திண்டுக்கல் கடையில் நேரில் பெறுதல்' : 'Self Pickup from Dindigul Yard'}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => onTrackOrder(activeOrder.orderNumber)}
            className="py-3 px-6 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <span>{t.trackOrderBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onContinueShopping}
            className="py-3 px-6 rounded bg-white hover:bg-brand-aquaTint text-brand-navy font-heading font-semibold text-xs sm:text-sm border border-brand-greyBorder flex items-center justify-center transition-colors"
          >
            {t.continueShopping}
          </button>
        </div>

        {isNegModalOpen && activeNegotiation && (
          <NegotiationModal
            negotiation={activeNegotiation}
            settings={settings}
            onClose={() => setIsNegModalOpen(false)}
            onNegotiationUpdated={handleNegotiationUpdated}
          />
        )}
      </div>
    </div>
  );
};
