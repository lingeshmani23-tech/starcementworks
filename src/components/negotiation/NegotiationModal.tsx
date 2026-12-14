import React, { useState, useEffect } from 'react';
import { Negotiation, AdminSettings, NegotiationOffer } from '../../types/index';
import { StorageService } from '../../services/storageService';
import { useLanguage } from '../../context/LanguageContext';
import {
  formatWhatsAppNumber,
  generateWhatsAppNegotiationMessage,
} from '../../config/businessConfig';
import {
  X,
  CheckCircle2,
  Clock,
  MessageSquare,
  AlertCircle,
  Send,
  RotateCcw,
  XCircle,
  History,
  Building,
  User,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface NegotiationModalProps {
  negotiation: Negotiation | null;
  settings: AdminSettings;
  onClose: () => void;
  onNegotiationUpdated: () => void;
}

export const NegotiationModal: React.FC<NegotiationModalProps> = ({
  negotiation,
  settings,
  onClose,
  onNegotiationUpdated,
}) => {
  const { t, isTamil } = useLanguage();
  const [isCounterFormOpen, setIsCounterFormOpen] = useState(false);
  const [counterPrice, setCounterPrice] = useState<string>('');
  const [counterMessage, setCounterMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!negotiation) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [negotiation, onClose]);

  if (!negotiation) return null;

  const isAccepted = negotiation.status === 'ACCEPTED';
  const isRejected = negotiation.status === 'REJECTED';
  const isExpired =
    negotiation.status === 'EXPIRED' ||
    (negotiation.expiresAt ? new Date(negotiation.expiresAt).getTime() < Date.now() : false);
  const canCustomerAct = !isAccepted && !isRejected && !isExpired && negotiation.status === 'ADMIN_COUNTERED';

  const remainingCounters = Math.max(0, negotiation.maxCountersAllowed - negotiation.counterCount);

  const handleAcceptOffer = async () => {
    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      await StorageService.acceptNegotiation({
        negotiationId: negotiation.id,
        acceptedBy: 'CUSTOMER',
        message: 'Customer accepted the business offer.',
      });

      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch { }

      onNegotiationUpdated();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to accept offer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitCounter = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(counterPrice);
    if (!priceNum || priceNum <= 0) {
      setErrorMsg(isTamil ? 'சரியான எதிர் விலையை உள்ளிடவும்.' : 'Please enter a valid counter price per unit.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      await StorageService.addNegotiationOffer({
        negotiationId: negotiation.id,
        senderType: 'CUSTOMER',
        pricePerUnit: priceNum,
        deliveryCharge: negotiation.currentDeliveryCharge || 0,
        discount: 0,
        message: counterMessage || 'Customer submitted a counter-offer.',
      });

      setIsCounterFormOpen(false);
      setCounterPrice('');
      setCounterMessage('');
      onNegotiationUpdated();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to submit counter offer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDecline = async () => {
    if (window.confirm(isTamil ? 'இந்த விலைக் கோரிக்கையை நிராகரிக்க விரும்புகிறீர்களா?' : 'Are you sure you want to decline this offer?')) {
      try {
        setIsSubmitting(true);
        await StorageService.rejectNegotiation({
          negotiationId: negotiation.id,
          rejectedBy: 'CUSTOMER',
          reason: 'Customer declined offer.',
        });
        onNegotiationUpdated();
      } catch (err: any) {
        setErrorMsg(err?.message || 'Failed to decline offer.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const whatsappMessage = generateWhatsAppNegotiationMessage(negotiation);
  const whatsappUrl = `https://wa.me/${formatWhatsAppNumber(
    settings.whatsappNumber
  )}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navyDark/75 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Price Negotiation Portal"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white border border-brand-greyBorder rounded-lg p-6 sm:p-8 shadow-elevated max-h-[90vh] overflow-y-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close negotiation modal"
          className="absolute top-4 right-4 p-2 text-brand-muted hover:text-brand-navy rounded hover:bg-brand-grey transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="border-b border-brand-greyBorder pb-4 space-y-1.5 pr-8">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-[3px] bg-brand-navy text-brand-aqua text-xs font-semibold font-mono">
              {negotiation.id}
            </span>
            <span className="text-xs text-brand-muted font-medium">
              {isTamil ? 'ஆர்டர்' : 'Order'} #{negotiation.orderNumber}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-heading font-bold text-brand-navy">
            {isTamil ? 'விலை பேரம் & சலுகை போர்டல்' : 'Price Negotiation Portal'}
          </h2>

          <div className="text-xs text-brand-slate">
            {isTamil ? 'பொருள்:' : 'Product:'}{' '}
            <span className="font-semibold text-brand-navy">
              {isTamil && negotiation.productNameTamil ? negotiation.productNameTamil : negotiation.productName}
            </span>{' '}
            · {isTamil ? 'எண்ணிக்கை:' : 'Qty:'}{' '}
            <span className="font-bold text-brand-teal tabular-nums">
              {negotiation.quantity} {isTamil ? 'அலகுகள்' : 'units'}
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded bg-brand-grey border border-brand-navy/30 text-brand-navy text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-brand-teal" />
            <span>{errorMsg}</span>
          </div>
        )}

        {isAccepted && (
          <div className="p-5 rounded bg-brand-aquaTint border border-brand-teal text-brand-navy space-y-3 animate-slide-down">
            <div className="flex items-center gap-2 font-heading font-bold text-base text-brand-navy">
              <CheckCircle2 className="w-5 h-5 text-brand-teal" />
              <span>{t.priceAgreedSuccessTitle}</span>
            </div>
            <p className="text-xs text-brand-slate leading-relaxed">
              {t.finalPriceLockedText}
            </p>
            <div className="p-4 rounded bg-white border border-brand-greyBorder grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-semibold">
              <div>
                <span className="text-brand-muted block text-[10px] uppercase">
                  {isTamil ? 'ஒப்புக்கொண்ட அலகு விலை' : 'Agreed Unit Price'}
                </span>
                <span className="text-brand-navy text-sm font-bold tabular-nums">₹{negotiation.finalUnitPrice}</span>
              </div>
              <div>
                <span className="text-brand-muted block text-[10px] uppercase">
                  {isTamil ? 'எண்ணிக்கை' : 'Quantity'}
                </span>
                <span className="text-brand-navy text-sm font-bold tabular-nums">{negotiation.quantity}</span>
              </div>
              <div>
                <span className="text-brand-muted block text-[10px] uppercase">
                  {isTamil ? 'டெலிவரி' : 'Delivery'}
                </span>
                <span className="text-brand-navy text-sm font-bold tabular-nums">₹{negotiation.finalDeliveryCharge || 0}</span>
              </div>
              <div>
                <span className="text-brand-teal block text-[10px] uppercase">
                  {isTamil ? 'இறுதித் தொகை' : 'Final Total'}
                </span>
                <span className="text-brand-teal text-base font-bold tabular-nums">₹{negotiation.finalTotal?.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="p-4 rounded bg-brand-grey border border-brand-greyBorder text-brand-navy text-xs flex items-center gap-3">
            <XCircle className="w-5 h-5 text-brand-navy flex-shrink-0" />
            <div>
              <span className="font-bold block text-sm text-brand-navy">{t.negotiationRejected}</span>
              <span className="text-brand-slate">This negotiation has been closed without agreement.</span>
            </div>
          </div>
        )}

        {!isAccepted && !isRejected && (
          <div className="p-5 rounded bg-brand-grey/60 border border-brand-greyBorder space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-greyBorder pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-teal" />
                <span className="font-heading font-bold text-sm text-brand-navy">
                  {isExpired
                    ? t.negotiationExpired
                    : negotiation.status === 'ADMIN_COUNTERED'
                      ? t.starCementOfferLabel
                      : (isTamil ? 'உங்கள் விலைக் கோரிக்கை பரிசீலனையில் உள்ளது' : 'Awaiting Star Cement Works Response')}
                </span>
              </div>

              {negotiation.expiresAt && !isExpired && (
                <div className="text-[11px] text-brand-teal font-semibold flex items-center gap-1 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {t.offerValidUntil}:{' '}
                    {new Date(negotiation.expiresAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-white p-4 rounded border border-brand-greyBorder">
              <div>
                <span className="text-brand-muted block text-[11px]">
                  {isTamil ? 'வழங்கப்பட்ட விலை' : 'Offered Rate'}
                </span>
                <span className="text-base font-heading font-bold text-brand-navy tabular-nums">
                  {negotiation.currentAdminOfferPrice
                    ? `₹${negotiation.currentAdminOfferPrice}`
                    : `₹${negotiation.customerExpectedPrice} (${isTamil ? 'இலக்கு' : 'Target'})`}
                </span>
                <span className="text-[10px] text-brand-muted block">/ {isTamil ? 'அலகு' : 'unit'}</span>
              </div>

              <div>
                <span className="text-brand-muted block text-[11px]">
                  {isTamil ? 'எண்ணிக்கை' : 'Quantity'}
                </span>
                <span className="text-base font-heading font-bold text-brand-navy tabular-nums">{negotiation.quantity}</span>
                <span className="text-[10px] text-brand-muted block">{isTamil ? 'அலகுகள்' : 'units'}</span>
              </div>

              <div>
                <span className="text-brand-muted block text-[11px]">
                  {isTamil ? 'டெலிவரி கட்டணம்' : 'Delivery Charge'}
                </span>
                <span className="text-base font-heading font-bold text-brand-navy tabular-nums">
                  ₹{negotiation.currentDeliveryCharge || 0}
                </span>
              </div>

              <div>
                <span className="text-brand-muted block text-[11px]">
                  {isTamil ? 'மொத்தத் தொகை' : 'Calculated Total'}
                </span>
                <span className="text-base font-heading font-bold text-brand-teal tabular-nums">
                  ₹{negotiation.currentTotal?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {canCustomerAct && !isCounterFormOpen && (
              <div className="pt-1 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={handleAcceptOffer}
                    disabled={isSubmitting}
                    className="py-2.5 px-4 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.acceptOfferBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCounterFormOpen(true)}
                    disabled={remainingCounters <= 0 || isSubmitting}
                    className="py-2.5 px-4 rounded bg-white hover:bg-brand-grey border border-brand-navy text-brand-navy font-heading font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.makeCounterOfferBtn} ({remainingCounters} left)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDecline}
                    disabled={isSubmitting}
                    className="py-2.5 px-4 rounded bg-white hover:bg-brand-grey text-brand-slate border border-brand-greyBorder text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5 text-brand-navy" />
                    <span>{t.declineOfferBtn}</span>
                  </button>
                </div>

                {remainingCounters <= 0 && (
                  <div className="p-3 rounded bg-brand-aquaTint text-brand-navy text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-brand-teal" />
                    <span>{t.maxCounterLimitReached}</span>
                  </div>
                )}
              </div>
            )}

            {isCounterFormOpen && (
              <form onSubmit={handleSubmitCounter} className="p-4 rounded bg-white border border-brand-teal space-y-3 animate-fade-in text-xs">
                <div className="font-heading font-bold text-brand-navy flex items-center justify-between">
                  <span>{t.makeCounterOfferBtn}</span>
                  <span className="text-[11px] text-brand-muted font-normal">{remainingCounters} attempts remaining</span>
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">
                    {t.yourCounterPriceLabel} *
                  </label>
                  <input
                    type="number"
                    required
                    value={counterPrice}
                    onChange={(e) => setCounterPrice(e.target.value)}
                    placeholder="e.g. 465"
                    className="w-full px-3.5 py-2.5 rounded bg-white border border-brand-greyBorder text-brand-navy font-bold text-sm focus:border-brand-teal focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">
                    {t.negotiationMessageLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={counterMessage}
                    onChange={(e) => setCounterMessage(e.target.value)}
                    placeholder={t.counterMessagePlaceholder}
                    className="w-full px-3 py-2 rounded bg-white border border-brand-greyBorder text-brand-navy text-xs resize-none focus:border-brand-teal focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsCounterFormOpen(false)}
                    className="px-4 py-2 rounded bg-brand-grey text-brand-slate font-semibold"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-semibold flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.submitCounterOfferBtn}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Chronological Timeline */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-heading font-semibold text-brand-muted uppercase tracking-wider">
            <History className="w-4 h-4 text-brand-teal" />
            <span>{t.offerHistoryTitle}</span>
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {negotiation.offers.map((offer: NegotiationOffer, idx: number) => {
              const isAdmin = offer.senderType === 'ADMIN';

              return (
                <div
                  key={offer.id || idx}
                  className={`p-4 rounded border text-xs space-y-2 ${
                    isAdmin
                      ? 'bg-brand-grey/50 border-brand-greyBorder ml-3 sm:ml-8'
                      : 'bg-brand-aquaTint border-brand-aqua mr-3 sm:mr-8'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-brand-navy">
                      {isAdmin ? <Building className="w-3.5 h-3.5 text-brand-navy" /> : <User className="w-3.5 h-3.5 text-brand-teal" />}
                      <span>{offer.senderName}</span>
                      <span className="px-2 py-0.5 text-[10px] rounded bg-white border border-brand-greyBorder text-brand-slate font-semibold">
                        {offer.offerType}
                      </span>
                    </div>

                    <span className="text-[11px] text-brand-muted flex-shrink-0">
                      {new Date(offer.createdAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono text-[11px] bg-white p-2.5 rounded border border-brand-greyBorder tabular-nums">
                    <div>
                      <span className="text-brand-muted block text-[10px]">Unit Price</span>
                      <span className="text-brand-navy font-bold">₹{offer.pricePerUnit}</span>
                    </div>
                    <div>
                      <span className="text-brand-muted block text-[10px]">Delivery</span>
                      <span className="text-brand-navy">₹{offer.deliveryCharge || 0}</span>
                    </div>
                    <div>
                      <span className="text-brand-muted block text-[10px]">Total</span>
                      <span className="text-brand-teal font-bold">₹{offer.totalAmount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {offer.message && (
                    <p className="text-brand-slate italic">“{offer.message}”</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-brand-greyBorder flex flex-wrap items-center justify-between gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-brand-teal hover:bg-brand-tealDark text-white text-xs font-semibold transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{t.sendNegotiationWhatsApp}</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded bg-brand-grey hover:bg-brand-greyBorder text-brand-navy text-xs font-semibold"
          >
            {isTamil ? 'மூடு' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
