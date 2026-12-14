import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { AdminSettings, Order, CustomerInfo, CartItem, Negotiation } from '../types/index';
import {
  Truck,
  Store,
  ShieldCheck,
  User,
  Phone,
  MessageSquare,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Lock,
  Zap,
  TrendingDown,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CheckoutPageProps {
  settings: AdminSettings;
  onOrderSuccess: (order: Order, negotiation?: Negotiation) => void;
  onBackToProducts: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  settings,
  onOrderSuccess,
  onBackToProducts,
}) => {
  const { t, isTamil } = useLanguage();
  const {
    items,
    customerInfo,
    setCustomerInfo,
    deliveryType,
    setDeliveryType,
    orderType,
    setOrderType,
    expectedUnitPrice,
    setExpectedUnitPrice,
    negotiationMessage,
    setNegotiationMessage,
    subtotal,
    hasCustomPricing,
    totalItemsCount,
    selectedBranch,
    openBranchModal,
    submitOrder,
  } = useCart();

  const [sameAsMobile, setSameAsMobile] = useState(
    !customerInfo.whatsapp || customerInfo.whatsapp === customerInfo.mobile
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isBulkOrder = totalItemsCount >= settings.defaultBulkThreshold;

  const handleInputChange = (field: keyof CustomerInfo, value: string) => {
    setCustomerInfo((prev: CustomerInfo) => {
      const updated = { ...prev, [field]: value };
      if (field === 'mobile' && sameAsMobile) {
        updated.whatsapp = value;
      }
      return updated;
    });
  };

  const handleSameAsMobileToggle = (checked: boolean) => {
    setSameAsMobile(checked);
    if (checked) {
      setCustomerInfo((prev: CustomerInfo) => ({ ...prev, whatsapp: prev.mobile }));
    }
  };

  const validateForm = (): boolean => {
    if (!customerInfo.fullName.trim()) {
      setErrorMsg(isTamil ? 'உங்கள் முழு பெயரை உள்ளிடவும்.' : 'Please enter your full name.');
      return false;
    }

    const cleanMobile = customerInfo.mobile.replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      setErrorMsg(isTamil ? 'சரியான 10-இலக்க மொபைல் எண்ணை உள்ளிடவும்.' : 'Please enter a valid 10-digit mobile number.');
      return false;
    }

    if (deliveryType === 'delivery' && !customerInfo.address.trim()) {
      setErrorMsg(isTamil ? 'டெலிவரி முகவரியை உள்ளிடவும்.' : 'Please enter your site delivery address.');
      return false;
    }

    if (orderType === 'negotiation' && expectedUnitPrice && Number(expectedUnitPrice) <= 0) {
      setErrorMsg(isTamil ? 'சரியான எதிர்பார்க்கப்படும் விலையை உள்ளிடவும்.' : 'Please enter a valid expected price.');
      return false;
    }

    setErrorMsg(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      const { order, negotiation } = await submitOrder(orderType === 'negotiation');

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}

      onOrderSuccess(order, negotiation);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to place order. Please check details or contact us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-20 max-w-lg mx-auto px-4 text-center space-y-4 font-body">
        <div className="w-14 h-14 rounded bg-white border border-brand-greyBorder flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7 text-brand-teal" />
        </div>
        <h2 className="text-xl font-heading font-bold text-brand-navy">{t.cartEmpty}</h2>
        <p className="text-sm text-brand-muted">{t.cartEmptySub}</p>
        <button
          type="button"
          onClick={onBackToProducts}
          className="px-6 py-3 rounded bg-brand-teal text-white text-xs font-heading font-semibold hover:bg-brand-tealDark"
        >
          {t.startShopping}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-brand-grey min-h-full py-10 sm:py-12 font-body">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between border-b border-brand-greyBorder pb-4">
          <button
            type="button"
            onClick={onBackToProducts}
            className="inline-flex items-center gap-2 text-xs font-heading font-semibold text-brand-slate hover:text-brand-teal transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isTamil ? 'பொருட்கள் பக்கத்திற்கு திரும்ப' : 'Back to Products'}</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs text-brand-teal font-semibold">
            <Lock className="w-3.5 h-3.5" />
            <span>{isTamil ? 'பாதுகாப்பான நேரடி ஆர்டர்' : 'Direct Order Dispatch'}</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <h1 className="type-section-title text-brand-navy">
            {orderType === 'negotiation'
              ? (isTamil ? 'விலை பேரம் & ஆர்டர் பதிவு' : 'Price Negotiation & Order Request')
              : (isTamil ? 'ஆர்டர் உறுதிப்படுத்தல்' : 'Order & Delivery Checkout')}
          </h1>
          <p className="type-body text-brand-slate">
            {orderType === 'negotiation'
              ? (isTamil
                  ? 'உங்கள் எதிர்பார்க்கப்படும் விலையை உள்ளிட்டு ஸ்டார் சிமெண்ட் ஒர்க்ஸ்-க்கு கோரிக்கை அனுப்பவும்.'
                  : 'Submit your target rate to request a custom bulk quotation from Star Cement Works.')
              : (isTamil
                  ? 'உங்கள் விபரங்களை பதிவு செய்து நேரடி ஆர்டரை உறுதி செய்யவும்.'
                  : 'Enter your site details to register your order and send confirmation via WhatsApp.')}
          </p>
        </div>

        {isBulkOrder && orderType !== 'negotiation' && (
          <div className="p-4 rounded bg-brand-aquaTint border border-brand-aqua flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <Sparkles className="w-5 h-5 text-brand-teal flex-shrink-0 mt-0.5 sm:mt-0" />
              <div>
                <div className="text-sm font-heading font-bold text-brand-navy flex items-center gap-2">
                  <span>{t.bulkOrderDetected}</span>
                  <span className="text-xs text-brand-teal">({totalItemsCount} units)</span>
                </div>
                <div className="text-xs text-brand-slate mt-0.5">{t.bulkThresholdPrompt}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOrderType('negotiation')}
              className="px-4 py-2 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-xs whitespace-nowrap self-start sm:self-auto"
            >
              {t.requestBestPrice}
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded bg-white border border-brand-navy text-brand-navy text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-brand-teal" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Branch Card */}
            <div className="p-5 rounded bg-white border border-brand-greyBorder space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-heading font-semibold text-brand-teal uppercase tracking-wider">
                  {isTamil ? 'ஒதுக்கப்பட்ட விநியோகக் கிளை' : 'Assigned Dispatch Yard'}
                </span>
                <button
                  type="button"
                  onClick={openBranchModal}
                  className="px-3 py-1 rounded bg-brand-navy hover:bg-brand-teal text-white text-xs font-heading font-semibold transition-colors"
                >
                  {isTamil ? 'கிளையை மாற்ற' : 'Change Yard'}
                </button>
              </div>
              <h3 className="text-base font-heading font-bold text-brand-navy">
                {isTamil ? selectedBranch.nameTamil : selectedBranch.name}
              </h3>
              <p className="text-xs text-brand-muted">
                {isTamil && selectedBranch.addressTamil ? selectedBranch.addressTamil : selectedBranch.address} ·{' '}
                {isTamil ? 'தொலைபேசி:' : 'Ph:'} {selectedBranch.phone}
              </p>
            </div>

            {/* Order Type */}
            <div className="p-5 rounded bg-white border border-brand-greyBorder space-y-3">
              <label className="text-xs font-heading font-bold text-brand-navy uppercase tracking-wider block">
                {t.orderTypeLabel}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setOrderType('standard')}
                  className={`p-3.5 rounded text-left border transition-colors ${
                    orderType === 'standard'
                      ? 'bg-brand-aquaTint border-brand-teal text-brand-navy'
                      : 'bg-white border-brand-greyBorder text-brand-muted hover:border-brand-navy'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 font-heading font-bold text-xs text-brand-navy">
                      <Zap className={`w-4 h-4 ${orderType === 'standard' ? 'text-brand-teal' : 'text-brand-muted'}`} />
                      <span>{t.standardOrderOption}</span>
                    </div>
                    {orderType === 'standard' && <CheckCircle2 className="w-4 h-4 text-brand-teal" />}
                  </div>
                  <div className="text-[11px] text-brand-muted">
                    {isTamil ? 'பட்டியல் விலையில் உடனடி ஆர்டர் பதிவு' : 'Direct purchase at listed catalog price'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setOrderType('negotiation')}
                  className={`p-3.5 rounded text-left border transition-colors ${
                    orderType === 'negotiation'
                      ? 'bg-brand-aquaTint border-brand-teal text-brand-navy'
                      : 'bg-white border-brand-greyBorder text-brand-muted hover:border-brand-navy'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 font-heading font-bold text-xs text-brand-navy">
                      <TrendingDown className={`w-4 h-4 ${orderType === 'negotiation' ? 'text-brand-teal' : 'text-brand-muted'}`} />
                      <span>{t.negotiatedOrderOption}</span>
                    </div>
                    {orderType === 'negotiation' && <CheckCircle2 className="w-4 h-4 text-brand-teal" />}
                  </div>
                  <div className="text-[11px] text-brand-muted">
                    {isTamil ? 'சிறப்பு மொத்த சலுகை விலை கோரிக்கை' : 'Request a discounted bulk rate before confirming'}
                  </div>
                </button>
              </div>

              {orderType === 'negotiation' && (
                <div className="pt-3 border-t border-brand-greyBorder space-y-3 animate-fade-in">
                  <div>
                    <label className="text-xs font-heading font-semibold text-brand-navy block mb-1">
                      {t.expectedPricePerUnit}
                    </label>
                    <input
                      type="number"
                      value={expectedUnitPrice}
                      onChange={(e) => setExpectedUnitPrice(e.target.value)}
                      placeholder={t.expectedPricePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded bg-white border border-brand-teal text-brand-navy font-heading font-bold text-sm focus:outline-none"
                    />
                    <span className="text-[11px] text-brand-muted mt-1 block">
                      {isTamil ? 'உங்கள் இலக்கு விலையை உள்ளிடவும்' : 'Enter your target budget per piece'}
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-heading font-semibold text-brand-navy block mb-1">
                      {t.negotiationMessageLabel}
                    </label>
                    <textarea
                      rows={2}
                      value={negotiationMessage}
                      onChange={(e) => setNegotiationMessage(e.target.value)}
                      placeholder={t.negotiationMessagePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded bg-white border border-brand-greyBorder text-brand-navy text-xs focus:border-brand-teal focus:outline-none resize-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Delivery Method */}
            <div className="p-5 rounded bg-white border border-brand-greyBorder space-y-4">
              <div className="flex items-center gap-2 text-sm font-heading font-bold text-brand-navy">
                <Truck className="w-4 h-4 text-brand-teal" />
                <span>{t.deliveryTypeLabel}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryType('delivery')}
                  className={`p-4 rounded text-left border transition-colors ${
                    deliveryType === 'delivery'
                      ? 'bg-brand-aquaTint border-brand-teal text-brand-navy'
                      : 'bg-white border-brand-greyBorder text-brand-muted hover:border-brand-navy'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 font-heading font-bold text-xs text-brand-navy">
                      <Truck className={`w-4 h-4 ${deliveryType === 'delivery' ? 'text-brand-teal' : 'text-brand-muted'}`} />
                      <span>{isTamil ? 'தளத்திற்கே டெலிவரி' : 'Site Delivery'}</span>
                    </div>
                    {deliveryType === 'delivery' && <CheckCircle2 className="w-4 h-4 text-brand-teal" />}
                  </div>
                  <div className="text-[11px] text-brand-muted">
                    {isTamil ? 'திண்டுக்கல் மற்றும் சுற்றுவட்டார பகுதிகளுக்கு' : 'Delivered directly to your construction site'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryType('pickup')}
                  className={`p-4 rounded text-left border transition-colors ${
                    deliveryType === 'pickup'
                      ? 'bg-brand-aquaTint border-brand-teal text-brand-navy'
                      : 'bg-white border-brand-greyBorder text-brand-muted hover:border-brand-navy'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 font-heading font-bold text-xs text-brand-navy">
                      <Store className={`w-4 h-4 ${deliveryType === 'pickup' ? 'text-brand-teal' : 'text-brand-muted'}`} />
                      <span>{isTamil ? 'கடையில் நேரில் பெறுதல்' : 'Shop Pickup'}</span>
                    </div>
                    {deliveryType === 'pickup' && <CheckCircle2 className="w-4 h-4 text-brand-teal" />}
                  </div>
                  <div className="text-[11px] text-brand-muted">
                    {isTamil ? 'திண்டுக்கல் கடையில் உங்கள் சொந்த வாகனத்தில்' : 'Collect directly from our Dindigul yard'}
                  </div>
                </button>
              </div>
            </div>

            {/* Customer Details */}
            <div className="p-5 rounded bg-white border border-brand-greyBorder space-y-4">
              <div className="flex items-center gap-2 text-sm font-heading font-bold text-brand-navy">
                <User className="w-4 h-4 text-brand-teal" />
                <span>{t.customerDetails}</span>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="text-xs font-heading font-semibold text-brand-navy block mb-1">
                    {t.fullName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerInfo.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded bg-white border border-brand-greyBorder text-brand-navy text-sm focus:border-brand-teal focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs font-heading font-semibold text-brand-navy block mb-1 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-brand-teal" />
                      <span>{t.mobileNumber} *</span>
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={14}
                      value={customerInfo.mobile}
                      onChange={(e) => handleInputChange('mobile', e.target.value)}
                      placeholder={t.mobilePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded bg-white border border-brand-greyBorder text-brand-navy text-sm focus:border-brand-teal focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-heading font-semibold text-brand-navy block mb-1 flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-brand-teal" />
                      <span>{t.whatsappNumber} *</span>
                    </label>
                    <input
                      type="tel"
                      required
                      disabled={sameAsMobile}
                      value={sameAsMobile ? customerInfo.mobile : customerInfo.whatsapp}
                      onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                      placeholder={t.whatsappPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded bg-white border border-brand-greyBorder text-brand-navy text-sm focus:border-brand-teal focus:outline-none disabled:bg-brand-grey/60"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-brand-slate cursor-pointer pt-0.5">
                  <input
                    type="checkbox"
                    checked={sameAsMobile}
                    onChange={(e) => handleSameAsMobileToggle(e.target.checked)}
                    className="rounded border-brand-greyBorder text-brand-teal focus:ring-brand-teal"
                  />
                  <span>{t.sameAsPhone}</span>
                </label>
              </div>
            </div>

            {deliveryType === 'delivery' && (
              <div className="p-5 rounded bg-white border border-brand-greyBorder space-y-4">
                <div className="flex items-center gap-2 text-sm font-heading font-bold text-brand-navy">
                  <MapPin className="w-4 h-4 text-brand-teal" />
                  <span>{t.deliveryAddress}</span>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="text-xs font-heading font-semibold text-brand-navy block mb-1">
                      {t.deliveryAddress} *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={customerInfo.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder={t.deliveryAddressPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded bg-white border border-brand-greyBorder text-brand-navy text-sm focus:border-brand-teal focus:outline-none resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-heading font-semibold text-brand-navy block mb-1">{t.area}</label>
                      <input
                        type="text"
                        value={customerInfo.area}
                        onChange={(e) => handleInputChange('area', e.target.value)}
                        placeholder={t.areaPlaceholder}
                        className="w-full px-3 py-2 rounded bg-white border border-brand-greyBorder text-brand-navy text-xs focus:border-brand-teal focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-heading font-semibold text-brand-navy block mb-1">{t.city}</label>
                      <input
                        type="text"
                        value={customerInfo.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        placeholder="Dindigul"
                        className="w-full px-3 py-2 rounded bg-white border border-brand-greyBorder text-brand-navy text-xs focus:border-brand-teal focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-heading font-semibold text-brand-navy block mb-1">{t.pincode}</label>
                      <input
                        type="text"
                        maxLength={6}
                        value={customerInfo.pincode}
                        onChange={(e) => handleInputChange('pincode', e.target.value)}
                        placeholder="624001"
                        className="w-full px-3 py-2 rounded bg-white border border-brand-greyBorder text-brand-navy text-xs focus:border-brand-teal focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="p-6 rounded bg-white border border-brand-greyBorder sticky top-28 space-y-6 shadow-architectural">
              <div className="flex items-center justify-between border-b border-brand-greyBorder pb-3">
                <h3 className="text-base font-heading font-bold text-brand-navy">
                  {t.orderSummary}
                </h3>
                <span className="text-xs font-bold text-brand-teal font-heading tabular-nums">
                  {totalItemsCount} {totalItemsCount === 1 ? t.item : t.items}
                </span>
              </div>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {items.map((item: CartItem) => {
                  const price = item.selectedVariant?.price ?? item.product.price;
                  const hasItemPrice = price !== undefined && price !== null;

                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 text-xs border-b border-brand-grey pb-2.5 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <div className="font-heading font-bold text-brand-navy truncate">
                          {isTamil ? item.product.nameTamil : item.product.name}
                        </div>
                        <div className="text-[11px] text-brand-muted mt-0.5">
                          {item.selectedVariant
                            ? `${isTamil && item.selectedVariant.nameTamil ? item.selectedVariant.nameTamil : item.selectedVariant.name} · `
                            : ''}
                          {item.quantity} {isTamil ? item.product.unitTamil : item.product.unit}
                        </div>
                      </div>

                      <div className="text-right font-heading font-bold text-brand-navy flex-shrink-0 tabular-nums">
                        {hasItemPrice ? (
                          `₹${((price || 0) * item.quantity).toLocaleString('en-IN')}`
                        ) : (
                          <span className="text-[11px] text-brand-teal">{isTamil ? 'விலை கேட்க' : 'Quote'}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 pt-3 border-t border-brand-greyBorder text-xs">
                <div className="flex justify-between text-brand-muted">
                  <span>{t.subtotal}</span>
                  <span className="text-brand-navy font-bold font-heading tabular-nums">
                    {hasCustomPricing ? t.priceToConfirm : `₹${subtotal.toLocaleString('en-IN')}`}
                  </span>
                </div>

                {orderType === 'negotiation' && expectedUnitPrice && (
                  <div className="flex justify-between text-brand-teal font-bold font-heading tabular-nums">
                    <span>{t.customerRequestedPriceLabel}</span>
                    <span>₹{Number(expectedUnitPrice).toLocaleString('en-IN')} / unit</span>
                  </div>
                )}

                <div className="flex justify-between text-brand-muted">
                  <span>{t.deliveryCharge}</span>
                  <span className="text-brand-slate font-medium">
                    {deliveryType === 'pickup'
                      ? (isTamil ? 'இலவசம் (பிக்கப்)' : 'Free (Pickup)')
                      : (isTamil ? 'தொலைவை பொறுத்து உறுதி செய்யப்படும்' : 'Confirmed upon dispatch')}
                  </span>
                </div>

                <div className="pt-3 border-t border-brand-greyBorder flex items-baseline justify-between text-base font-heading font-bold text-brand-navy">
                  <span>{t.total}</span>
                  <span className="text-brand-teal text-xl tabular-nums">
                    {orderType === 'negotiation'
                      ? (isTamil ? 'பேச்சுவார்த்தையில்' : 'Under Negotiation')
                      : (hasCustomPricing ? t.priceToConfirm : `₹${subtotal.toLocaleString('en-IN')}`)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded font-heading font-semibold text-sm text-white bg-brand-teal hover:bg-brand-tealDark flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>{isTamil ? 'பதிவு செய்யப்படுகிறது...' : 'Submitting Request...'}</span>
                ) : orderType === 'negotiation' ? (
                  <>
                    <TrendingDown className="w-4 h-4" />
                    <span>{t.submitPriceRequest}</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>{t.placeOrder}</span>
                  </>
                )}
              </button>

              <div className="p-3.5 rounded bg-brand-grey/60 border border-brand-greyBorder text-xs text-brand-slate space-y-1">
                <div className="flex items-center gap-1.5 text-brand-navy font-semibold font-heading">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-teal" />
                  <span>{isTamil ? 'கட்டண முறை:' : 'Payment & Confirmation'}</span>
                </div>
                <p className="leading-relaxed">
                  {orderType === 'negotiation'
                    ? (isTamil
                        ? 'ஸ்டார் சிமெண்ட் ஒர்க்ஸ் இறுதி விலையை வழங்கிய பிறகு நீங்கள் உறுதி செய்யலாம்.'
                        : 'Star Cement Works will review and offer their best rate before final confirmation.')
                    : (isTamil
                        ? 'பொருட்கள் தளத்தில் டெலிவரி செய்யப்படும் போது செலுத்தும் முறை.'
                        : 'Pay upon site delivery or at shop pickup.')}
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
