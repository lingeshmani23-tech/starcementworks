import React, { useState, useEffect, useRef } from 'react';
import {
  Order,
  Product,
  AdminSettings,
  OrderStatus,
  ProductCategory,
  Negotiation,
} from '../types/index';
import { PRODUCT_CATEGORIES } from '../data/initialData';
import { StorageService } from '../services/storageService';
import { useLanguage } from '../context/LanguageContext';
import { formatWhatsAppNumber, formatTelLink } from '../config/businessConfig';
import { SafeImage } from '../components/common/SafeImage';
import {
  Lock,
  LogOut,
  Package,
  ShoppingBag,
  Settings as SettingsIcon,
  LayoutDashboard,
  Search,
  Filter,
  CheckCircle2,
  Phone,
  MessageSquare,
  Plus,
  Edit,
  Trash2,
  AlertCircle,
  TrendingDown,
  Building,
  Send,
  RefreshCw,
} from 'lucide-react';

interface AdminPageProps {
  settings: AdminSettings;
  onSettingsUpdated: (newSettings: AdminSettings) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  settings,
  onSettingsUpdated,
}) => {
  const { t, isTamil } = useLanguage();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState(false);

  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'orders' | 'negotiations' | 'products' | 'settings'
  >('dashboard');

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [negotiations, setNegotiations] = useState<Negotiation[]>([]);
  const [localSettings, setLocalSettings] = useState<AdminSettings>(settings);
  const [isLoading, setIsLoading] = useState(false);

  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [negSearch, setNegSearch] = useState('');
  const [negStatusFilter, setNegStatusFilter] = useState<string>('all');

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  const [selectedNegotiation, setSelectedNegotiation] = useState<Negotiation | null>(null);
  const [adminOfferPrice, setAdminOfferPrice] = useState<string>('');
  const [adminDeliveryCharge, setAdminDeliveryCharge] = useState<string>('0');
  const [adminDiscount, setAdminDiscount] = useState<string>('0');
  const [adminMessage, setAdminMessage] = useState<string>('');
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);

  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [fetchedOrders, fetchedProducts, fetchedSettings, fetchedNegs] = await Promise.all([
        StorageService.getOrders(),
        StorageService.getProducts(),
        StorageService.getSettings(),
        StorageService.getNegotiations(),
      ]);
      setOrders(fetchedOrders);
      setProducts(fetchedProducts);
      setLocalSettings(fetchedSettings);
      setNegotiations(fetchedNegs);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated]);

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedbackMsg(null), 3200);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedPin = (settings.adminPin || '9443').trim();
    if (pinInput.trim() === expectedPin) {
      setIsAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPinInput('');
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await StorageService.updateOrderStatus(orderId, newStatus);
      showFeedback(t.orderUpdated);
      loadAllData();
    } catch {
      alert('Failed to update order status');
    }
  };

  const handleOpenNegotiation = (neg: Negotiation) => {
    setSelectedNegotiation(neg);
    setAdminOfferPrice(
      neg.currentAdminOfferPrice?.toString() || neg.referencePrice?.toString() || ''
    );
    setAdminDeliveryCharge(neg.currentDeliveryCharge?.toString() || '0');
    setAdminDiscount(neg.currentDiscount?.toString() || '0');
    setAdminMessage('Special bulk rate available for your requirement.');
  };

  const handleSendAdminOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNegotiation) return;

    const price = Number(adminOfferPrice);
    if (!price || price <= 0) {
      alert('Please enter a valid offered unit price.');
      return;
    }

    const minPrice = selectedNegotiation.minAllowedPrice;
    if (minPrice && price < minPrice) {
      const confirmLow = window.confirm(
        `WARNING: Offered price (₹${price}) is BELOW the configured minimum price floor (₹${minPrice}). Are you sure you want to proceed?`
      );
      if (!confirmLow) return;
    }

    try {
      setIsSubmittingOffer(true);
      await StorageService.addNegotiationOffer({
        negotiationId: selectedNegotiation.id,
        senderType: 'ADMIN',
        pricePerUnit: price,
        deliveryCharge: Number(adminDeliveryCharge || 0),
        discount: Number(adminDiscount || 0),
        message: adminMessage || 'Business quotation from Star Cement Works.',
      });

      showFeedback('Offer sent to customer successfully!');
      setSelectedNegotiation(null);
      loadAllData();
    } catch (err: any) {
      alert(err?.message || 'Failed to submit offer.');
    } finally {
      setIsSubmittingOffer(false);
    }
  };

  const handleAdminAccept = async (neg: Negotiation) => {
    if (window.confirm(`Accept customer price of ₹${neg.customerExpectedPrice}/unit for ${neg.quantity} units?`)) {
      try {
        await StorageService.acceptNegotiation({
          negotiationId: neg.id,
          acceptedBy: 'ADMIN',
          message: 'Offer accepted by Star Cement Works admin.',
        });
        showFeedback('Negotiation accepted and Order confirmed!');
        setSelectedNegotiation(null);
        loadAllData();
      } catch (err: any) {
        alert(err?.message || 'Failed to accept negotiation.');
      }
    }
  };

  const handleAdminReject = async (neg: Negotiation) => {
    const reason = window.prompt('Enter reason for declining negotiation:');
    if (reason !== null) {
      try {
        await StorageService.rejectNegotiation({
          negotiationId: neg.id,
          rejectedBy: 'ADMIN',
          reason: reason || 'Price request declined by Star Cement Works.',
        });
        showFeedback('Negotiation declined.');
        setSelectedNegotiation(null);
        loadAllData();
      } catch (err: any) {
        alert(err?.message || 'Failed to reject negotiation.');
      }
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      await StorageService.saveProduct({
        ...editingProduct,
        hasPrice: Boolean(editingProduct.price && editingProduct.price > 0),
      });
      showFeedback(t.productSaved);
      setIsProductModalOpen(false);
      setEditingProduct(null);
      loadAllData();
    } catch {
      alert('Failed to save product');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await StorageService.deleteProduct(id);
      showFeedback('Product deleted successfully');
      loadAllData();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await StorageService.updateSettings(localSettings);
      onSettingsUpdated(updated);
      showFeedback(t.settingsUpdated);
    } catch {
      alert('Failed to update settings');
    }
  };

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="bg-brand-grey min-h-full py-16 sm:py-24 px-4 font-body">
        <div className="max-w-md mx-auto p-8 rounded bg-white border border-brand-greyBorder shadow-elevated space-y-6 text-center">
          <div className="w-12 h-12 rounded bg-brand-navy flex items-center justify-center mx-auto text-brand-aqua">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-heading font-bold text-brand-navy">{t.adminLoginTitle}</h1>
            <p className="text-xs text-brand-muted leading-relaxed">
              {isTamil
                ? 'ஆர்டர்கள், விலை பேச்சுவார்த்தை மற்றும் பொருட்களை நிர்வகிக்க உங்கள் PIN உள்ளிடவும்.'
                : 'Enter your Admin PIN to manage orders, negotiations, and product inventory.'}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded bg-brand-grey border border-brand-navy/30 text-brand-navy text-xs flex items-center gap-2 text-left">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-brand-teal" />
              <span>{t.invalidPin}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              maxLength={8}
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder={t.adminPinPlaceholder}
              className="w-full text-center tracking-widest text-lg font-mono py-3 rounded bg-brand-grey/60 border border-brand-greyBorder text-brand-navy focus:border-brand-teal focus:bg-white focus:outline-none"
            />

            <button
              type="submit"
              className="w-full py-3 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-xs sm:text-sm transition-colors"
            >
              {t.adminLoginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customer.fullName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customer.mobile.includes(orderSearch);

    const matchesStatus = orderStatusFilter === 'all' ? true : o.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredNegotiations = negotiations.filter((n) => {
    const matchesSearch =
      n.id.toLowerCase().includes(negSearch.toLowerCase()) ||
      n.orderNumber.toLowerCase().includes(negSearch.toLowerCase()) ||
      n.customerName.toLowerCase().includes(negSearch.toLowerCase()) ||
      n.customerMobile.includes(negSearch);

    const matchesStatus = negStatusFilter === 'all' ? true : n.status === negStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalOrdersCount = orders.length;
  const newOrdersCount = orders.filter((o) => o.status === 'NEW').length;
  const pendingNegCount = negotiations.filter(
    (n) => n.status === 'CUSTOMER_OFFERED' || n.status === 'CUSTOMER_COUNTERED' || n.status === 'NEGOTIATION_PENDING'
  ).length;
  const acceptedNegCount = negotiations.filter((n) => n.status === 'ACCEPTED').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'COMPLETED').length;
  const totalProductsCount = products.length;
  const totalNegotiatedSales = negotiations
    .filter((n) => n.status === 'ACCEPTED')
    .reduce((acc, n) => acc + (n.finalTotal || 0), 0);

  return (
    <div className="bg-brand-grey min-h-full py-10 font-body animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-greyBorder pb-5">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-[3px] bg-brand-navy text-brand-aqua text-[10px] font-heading font-semibold uppercase tracking-wider">
              Management Portal
            </span>
            <h1 className="text-2xl font-heading font-bold text-brand-navy mt-1">
              STAR CEMENT WORKS — Control Center
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAllData}
              disabled={isLoading}
              className="px-3.5 py-2 rounded bg-white hover:bg-brand-aquaTint text-brand-navy border border-brand-greyBorder text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded bg-white hover:bg-brand-navy hover:text-white text-brand-navy border border-brand-greyBorder text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.adminLogout}</span>
            </button>
          </div>
        </div>

        {feedbackMsg && (
          <div className="p-3.5 rounded bg-brand-aquaTint border border-brand-teal text-brand-navy text-xs font-semibold flex items-center gap-2 animate-slide-down">
            <CheckCircle2 className="w-4 h-4 text-brand-teal" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="p-1.5 rounded bg-brand-navy flex flex-wrap gap-1.5 font-heading">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'dashboard' ? 'bg-brand-teal text-white' : 'text-brand-aqua/75 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>{t.tabDashboard}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'orders' ? 'bg-brand-teal text-white' : 'text-brand-aqua/75 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{t.tabOrders}</span>
            {newOrdersCount > 0 && (
              <span className="px-1.5 py-0.5 bg-brand-aqua text-brand-navy text-[10px] font-bold rounded-full tabular-nums">
                {newOrdersCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('negotiations')}
            className={`px-4 py-2 rounded text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'negotiations' ? 'bg-brand-teal text-white' : 'text-brand-aqua/75 hover:text-white'
            }`}
          >
            <TrendingDown className="w-4 h-4" />
            <span>{t.tabNegotiations}</span>
            {pendingNegCount > 0 && (
              <span className="px-1.5 py-0.5 bg-brand-aqua text-brand-navy text-[10px] font-bold rounded-full tabular-nums">
                {pendingNegCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'products' ? 'bg-brand-teal text-white' : 'text-brand-aqua/75 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>{t.tabProducts} ({totalProductsCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded text-xs font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'settings' ? 'bg-brand-teal text-white' : 'text-brand-aqua/75 hover:text-white'
            }`}
          >
            <SettingsIcon className="w-4 h-4" />
            <span>{t.tabSettings}</span>
          </button>
        </div>

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 tabular-nums">
              <div className="p-5 rounded bg-white border border-brand-greyBorder">
                <span className="text-[11px] font-semibold text-brand-muted uppercase block">Total Orders</span>
                <span className="text-2xl font-heading font-bold text-brand-navy mt-1 block">{totalOrdersCount}</span>
              </div>

              <div className="p-5 rounded bg-brand-aquaTint border border-brand-aqua">
                <span className="text-[11px] font-semibold text-brand-teal uppercase block">New Orders</span>
                <span className="text-2xl font-heading font-bold text-brand-navy mt-1 block">{newOrdersCount}</span>
              </div>

              <div className="p-5 rounded bg-white border border-brand-greyBorder">
                <span className="text-[11px] font-semibold text-brand-muted uppercase block">Pending Quotes</span>
                <span className="text-2xl font-heading font-bold text-brand-navy mt-1 block">{pendingNegCount}</span>
              </div>

              <div className="p-5 rounded bg-white border border-brand-greyBorder">
                <span className="text-[11px] font-semibold text-brand-teal uppercase block">Agreed Deals</span>
                <span className="text-2xl font-heading font-bold text-brand-teal mt-1 block">{acceptedNegCount}</span>
              </div>

              <div className="p-5 rounded bg-white border border-brand-greyBorder">
                <span className="text-[11px] font-semibold text-brand-muted uppercase block">Completed</span>
                <span className="text-2xl font-heading font-bold text-brand-navy mt-1 block">{completedOrdersCount}</span>
              </div>

              <div className="p-5 rounded bg-brand-navy text-white border border-brand-navyLight">
                <span className="text-[11px] font-semibold text-brand-aqua uppercase block">Negotiated Sales</span>
                <span className="text-lg font-heading font-bold text-white mt-1 block">
                  ₹{totalNegotiatedSales.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded bg-white border border-brand-greyBorder space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-heading font-bold text-brand-navy">Recent Customer Orders</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs text-brand-teal hover:underline font-semibold"
                  >
                    View All Orders →
                  </button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {orders.length === 0 ? (
                    <p className="text-xs text-brand-muted py-6 text-center">No orders placed yet.</p>
                  ) : (
                    orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="p-3 rounded bg-brand-grey/50 border border-brand-greyBorder flex items-center justify-between text-xs">
                        <div>
                          <span className="font-mono font-bold text-brand-teal">{o.orderNumber}</span>
                          <span className="text-brand-navy font-semibold ml-2">{o.customer.fullName}</span>
                          <div className="text-[11px] text-brand-muted">{o.items.length} items · {o.customer.deliveryType}</div>
                        </div>
                        <span className="px-2.5 py-1 rounded bg-white border border-brand-greyBorder text-[10px] font-bold text-brand-navy">
                          {o.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="p-5 rounded bg-white border border-brand-greyBorder space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-heading font-bold text-brand-navy">Pending Price Negotiations</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('negotiations')}
                    className="text-xs text-brand-teal hover:underline font-semibold"
                  >
                    Manage Negotiations →
                  </button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {negotiations.filter((n) => n.status !== 'ACCEPTED' && n.status !== 'REJECTED').length === 0 ? (
                    <p className="text-xs text-brand-muted py-6 text-center">No pending negotiations.</p>
                  ) : (
                    negotiations
                      .filter((n) => n.status !== 'ACCEPTED' && n.status !== 'REJECTED')
                      .slice(0, 5)
                      .map((n) => (
                        <div key={n.id} className="p-3 rounded bg-brand-grey/50 border border-brand-greyBorder flex items-center justify-between text-xs">
                          <div>
                            <div className="font-bold text-brand-navy">{n.productName} ({n.quantity} units)</div>
                            <div className="text-[11px] text-brand-muted">
                              Customer: {n.customerName} · Target: ₹{n.customerExpectedPrice}/unit
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('negotiations');
                              handleOpenNegotiation(n);
                            }}
                            className="px-3 py-1.5 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-semibold text-[11px]"
                          >
                            Review
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="p-4 rounded bg-white border border-brand-greyBorder flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1 min-w-[240px] relative">
                <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder={t.searchOrders}
                  className="w-full pl-9 pr-4 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-xs text-brand-navy focus:border-brand-teal focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-muted" />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="text-xs bg-white border border-brand-greyBorder rounded px-3 py-2 text-brand-navy focus:outline-none"
                >
                  <option value="all">{t.filterAllStatuses}</option>
                  <option value="NEW">NEW</option>
                  <option value="NEGOTIATION_PENDING">NEGOTIATION_PENDING</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="READY">READY</option>
                  <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded border border-brand-greyBorder bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-brand-navy text-brand-aqua uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Customer &amp; Phone</th>
                    <th className="p-3.5">Items</th>
                    <th className="p-3.5">Delivery Location</th>
                    <th className="p-3.5">Total</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-greyBorder">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-brand-muted">
                        {t.noOrdersFound}
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-brand-aquaTint/40 transition-colors">
                        <td className="p-3.5 font-mono font-bold text-brand-teal whitespace-nowrap">
                          {order.orderNumber}
                          {order.isNegotiated && (
                            <span className="block text-[10px] text-brand-muted font-sans">Negotiated</span>
                          )}
                        </td>

                        <td className="p-3.5 whitespace-nowrap">
                          <div className="font-bold text-brand-navy">{order.customer.fullName}</div>
                          <div className="text-brand-muted">{order.customer.mobile}</div>
                        </td>

                        <td className="p-3.5">
                          <div className="space-y-0.5">
                            {order.items.map((it, i) => (
                              <div key={i} className="text-brand-slate">
                                {it.productName} × {it.quantity}
                              </div>
                            ))}
                          </div>
                        </td>

                        <td className="p-3.5 text-brand-slate">
                          {order.customer.deliveryType === 'delivery'
                            ? `${order.customer.address}, ${order.customer.city}`
                            : 'Pickup'}
                        </td>

                        <td className="p-3.5 font-bold text-brand-navy whitespace-nowrap tabular-nums">
                          {order.total ? `₹${order.total.toLocaleString('en-IN')}` : 'TBC'}
                        </td>

                        <td className="p-3.5 whitespace-nowrap">
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                            className="bg-white border border-brand-greyBorder text-[11px] rounded px-2.5 py-1 text-brand-navy font-semibold focus:border-brand-teal focus:outline-none"
                          >
                            <option value="NEW">NEW</option>
                            <option value="NEGOTIATION_PENDING">NEGOTIATION_PENDING</option>
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="PROCESSING">PROCESSING</option>
                            <option value="READY">READY</option>
                            <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>

                        <td className="p-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <a
                              href={`https://wa.me/${formatWhatsAppNumber(order.customer.whatsapp || order.customer.mobile)}?text=${encodeURIComponent(`Hello ${order.customer.fullName}, regarding your Star Cement Works Order #${order.orderNumber}:`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded bg-brand-teal hover:bg-brand-tealDark text-white"
                              title="Chat on WhatsApp"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </a>

                            <a
                              href={formatTelLink(order.customer.mobile)}
                              className="p-1.5 rounded bg-brand-navy hover:bg-brand-navyLight text-white"
                              title="Call Customer"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: NEGOTIATIONS */}
        {activeTab === 'negotiations' && (
          <div className="space-y-4">
            <div className="p-4 rounded bg-white border border-brand-greyBorder flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1 min-w-[240px] relative">
                <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={negSearch}
                  onChange={(e) => setNegSearch(e.target.value)}
                  placeholder="Search negotiations by ID, Order number or customer..."
                  className="w-full pl-9 pr-4 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-xs text-brand-navy focus:border-brand-teal focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-muted" />
                <select
                  value={negStatusFilter}
                  onChange={(e) => setNegStatusFilter(e.target.value)}
                  className="text-xs bg-white border border-brand-greyBorder rounded px-3 py-2 text-brand-navy focus:outline-none"
                >
                  <option value="all">All Negotiation Statuses</option>
                  <option value="CUSTOMER_OFFERED">CUSTOMER_OFFERED</option>
                  <option value="ADMIN_COUNTERED">ADMIN_COUNTERED</option>
                  <option value="CUSTOMER_COUNTERED">CUSTOMER_COUNTERED</option>
                  <option value="ACCEPTED">ACCEPTED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded border border-brand-greyBorder bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-brand-navy text-brand-aqua uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3.5">Negotiation ID</th>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Product &amp; Qty</th>
                    <th className="p-3.5">Customer Target</th>
                    <th className="p-3.5">Current Offer</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-greyBorder">
                  {filteredNegotiations.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-brand-muted">
                        No price negotiations found.
                      </td>
                    </tr>
                  ) : (
                    filteredNegotiations.map((neg) => (
                      <tr key={neg.id} className="hover:bg-brand-aquaTint/40 transition-colors">
                        <td className="p-3.5 font-mono font-bold text-brand-navy whitespace-nowrap">{neg.id}</td>
                        <td className="p-3.5 font-mono text-brand-teal whitespace-nowrap">{neg.orderNumber}</td>
                        <td className="p-3.5 whitespace-nowrap">
                          <div className="font-bold text-brand-navy">{neg.customerName}</div>
                          <div className="text-brand-muted">{neg.customerMobile}</div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-bold text-brand-navy">{neg.productName}</div>
                          <div className="text-brand-muted">{neg.quantity} units</div>
                        </td>
                        <td className="p-3.5 font-bold text-brand-navy whitespace-nowrap tabular-nums">
                          {neg.customerExpectedPrice ? `₹${neg.customerExpectedPrice}/unit` : 'Quote'}
                        </td>
                        <td className="p-3.5 font-bold text-brand-teal whitespace-nowrap tabular-nums">
                          {neg.currentAdminOfferPrice ? `₹${neg.currentAdminOfferPrice}/unit` : 'Not offered yet'}
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-[3px] text-[10px] font-bold ${
                              neg.status === 'ACCEPTED'
                                ? 'bg-brand-aqua text-brand-navy'
                                : neg.status === 'REJECTED'
                                ? 'bg-brand-grey text-brand-muted'
                                : 'bg-brand-navy text-brand-aqua'
                            }`}
                          >
                            {neg.status}
                          </span>
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenNegotiation(neg)}
                              className="px-3 py-1.5 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-semibold text-[11px]"
                            >
                              Review Offer
                            </button>
                            {neg.status !== 'ACCEPTED' && neg.status !== 'REJECTED' && (
                              <button
                                type="button"
                                onClick={() => handleAdminAccept(neg)}
                                className="p-1.5 rounded bg-brand-navy hover:bg-brand-teal text-white"
                                title="Accept Customer Price"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-heading font-bold text-brand-navy">
                Product Catalog &amp; Pricing ({totalProductsCount})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct({
                    id: `prod-${Date.now()}`,
                    code: `SCW-NEW-${Math.floor(10 + Math.random() * 90)}`,
                    name: '',
                    nameTamil: '',
                    category: 'cement-rings',
                    categoryNameEn: 'Cement Rings',
                    categoryNameTa: 'சிமெண்ட் வளையங்கள்',
                    description: '',
                    descriptionTamil: '',
                    imageUrl: '/images/cement-rings.jpg',
                    hasPrice: true,
                    price: 500,
                    referencePrice: 500,
                    minAllowedPrice: 420,
                    isNegotiationEnabled: true,
                    bulkThreshold: 20,
                    unit: 'piece',
                    unitTamil: 'எண்ணிக்கை',
                    stock: 50,
                    isActive: true,
                    variants: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  });
                  setIsProductModalOpen(true);
                }}
                className="px-4 py-2 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-semibold text-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{t.addProduct}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((prod) => (
                <div key={prod.id} className="p-4 rounded bg-white border border-brand-greyBorder space-y-3">
                  <div className="flex gap-3">
                    <SafeImage
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="w-16 h-16 rounded object-cover bg-brand-grey flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono font-bold text-brand-teal">{prod.code}</div>
                      <div className="font-heading font-bold text-brand-navy truncate text-xs">{prod.name}</div>
                      <div className="text-[11px] text-brand-muted mt-0.5 tabular-nums">
                        Stock: {prod.stock} · Base: ₹{prod.price || 'TBC'}
                      </div>
                      <div className="text-[10px] text-brand-teal font-semibold tabular-nums">
                        Min Floor: ₹{prod.minAllowedPrice || 'None'}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-brand-grey">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(prod);
                        setIsProductModalOpen(true);
                      }}
                      aria-label={`Edit ${prod.name}`}
                      className="p-1.5 rounded bg-brand-grey text-brand-navy hover:bg-brand-aquaTint"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod.id)}
                      aria-label={`Delete ${prod.name}`}
                      className="p-1.5 rounded bg-brand-grey text-brand-navy hover:bg-brand-navy hover:text-white"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="p-6 rounded bg-white border border-brand-greyBorder space-y-6 max-w-3xl">
            <h2 className="text-base font-heading font-bold text-brand-navy border-b border-brand-greyBorder pb-3">
              Business Configuration &amp; Negotiation Parameters
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-brand-navy block mb-1">Primary Phone Number</label>
                <input
                  type="text"
                  value={localSettings.phonePrimary}
                  onChange={(e) => setLocalSettings({ ...localSettings, phonePrimary: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                />
              </div>

              <div>
                <label className="font-semibold text-brand-navy block mb-1">Secondary Phone Number</label>
                <input
                  type="text"
                  value={localSettings.phoneSecondary}
                  onChange={(e) => setLocalSettings({ ...localSettings, phoneSecondary: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                />
              </div>

              <div>
                <label className="font-semibold text-brand-navy block mb-1">WhatsApp Order Number</label>
                <input
                  type="text"
                  value={localSettings.whatsappNumber}
                  onChange={(e) => setLocalSettings({ ...localSettings, whatsappNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                />
              </div>

              <div>
                <label className="font-semibold text-brand-navy block mb-1">Default Bulk Order Threshold</label>
                <input
                  type="number"
                  value={localSettings.defaultBulkThreshold}
                  onChange={(e) => setLocalSettings({ ...localSettings, defaultBulkThreshold: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                />
              </div>

              <div>
                <label className="font-semibold text-brand-navy block mb-1">Max Customer Counter Offers</label>
                <input
                  type="number"
                  value={localSettings.maxCounterOffers}
                  onChange={(e) => setLocalSettings({ ...localSettings, maxCounterOffers: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                />
              </div>

              <div>
                <label className="font-semibold text-brand-navy block mb-1">Offer Validity (Hours)</label>
                <input
                  type="number"
                  value={localSettings.offerValidityHours}
                  onChange={(e) => setLocalSettings({ ...localSettings, offerValidityHours: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                />
              </div>

              <div>
                <label className="font-semibold text-brand-navy block mb-1">Admin Security PIN</label>
                <input
                  type="text"
                  value={localSettings.adminPin}
                  onChange={(e) => setLocalSettings({ ...localSettings, adminPin: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                />
              </div>

              <div>
                <label className="font-semibold text-brand-navy block mb-1">Google Rating Value</label>
                <input
                  type="number"
                  step="0.1"
                  value={localSettings.googleRating}
                  onChange={(e) => setLocalSettings({ ...localSettings, googleRating: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-heading font-semibold text-xs"
            >
              {t.saveSettings}
            </button>
          </form>
        )}

        {/* MODAL: NEGOTIATION REVIEW */}
        {selectedNegotiation && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navyDark/75"
            role="dialog"
            aria-modal="true"
            onClick={() => setSelectedNegotiation(null)}
          >
            <div
              className="relative w-full max-w-2xl bg-white border border-brand-greyBorder rounded-lg p-6 sm:p-8 shadow-elevated max-h-[90vh] overflow-y-auto space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-brand-greyBorder pb-3">
                <div>
                  <span className="text-[10px] font-bold text-brand-teal font-mono">{selectedNegotiation.id}</span>
                  <h2 className="text-lg font-heading font-bold text-brand-navy">Review &amp; Send Price Offer</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNegotiation(null)}
                  className="p-1.5 rounded bg-brand-grey text-brand-muted hover:text-brand-navy"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 rounded bg-brand-grey/60 border border-brand-greyBorder grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-brand-muted block text-[10px]">Product</span>
                  <span className="font-bold text-brand-navy">{selectedNegotiation.productName}</span>
                </div>
                <div>
                  <span className="text-brand-muted block text-[10px]">Quantity</span>
                  <span className="font-bold text-brand-teal tabular-nums">{selectedNegotiation.quantity} units</span>
                </div>
                <div>
                  <span className="text-brand-muted block text-[10px]">Customer Target</span>
                  <span className="font-bold text-brand-navy tabular-nums">₹{selectedNegotiation.customerExpectedPrice}/unit</span>
                </div>
                <div>
                  <span className="text-brand-muted block text-[10px]">Min Floor Protection</span>
                  <span className="font-bold text-brand-teal tabular-nums">₹{selectedNegotiation.minAllowedPrice || 'None'}</span>
                </div>
              </div>

              <form onSubmit={handleSendAdminOffer} className="p-5 rounded bg-brand-grey/60 border border-brand-greyBorder space-y-4 text-xs">
                <div className="font-heading font-bold text-brand-navy flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-brand-teal" />
                  <span>Construct Business Quotation</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-brand-navy block mb-1">
                      {t.adminOfferedPriceLabel} *
                    </label>
                    <input
                      type="number"
                      required
                      value={adminOfferPrice}
                      onChange={(e) => setAdminOfferPrice(e.target.value)}
                      placeholder="e.g. 480"
                      className="w-full px-3 py-2 rounded bg-white border border-brand-greyBorder text-brand-navy font-bold text-sm focus:border-brand-teal focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-brand-navy block mb-1">
                      {t.adminDeliveryChargeLabel}
                    </label>
                    <input
                      type="number"
                      value={adminDeliveryCharge}
                      onChange={(e) => setAdminDeliveryCharge(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 rounded bg-white border border-brand-greyBorder text-brand-navy text-xs focus:border-brand-teal focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-brand-navy block mb-1">
                      {t.adminDiscountLabel}
                    </label>
                    <input
                      type="number"
                      value={adminDiscount}
                      onChange={(e) => setAdminDiscount(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 rounded bg-white border border-brand-greyBorder text-brand-navy text-xs focus:border-brand-teal focus:outline-none"
                    />
                  </div>
                </div>

                <div className="p-3 rounded bg-white border border-brand-greyBorder flex items-center justify-between text-xs tabular-nums">
                  <span className="text-brand-muted">
                    Calculated Total: ({adminOfferPrice || 0} × {selectedNegotiation.quantity}) + {adminDeliveryCharge || 0} - {adminDiscount || 0}
                  </span>
                  <span className="text-base font-heading font-bold text-brand-teal">
                    = ₹{(((Number(adminOfferPrice) || 0) * selectedNegotiation.quantity) + (Number(adminDeliveryCharge) || 0) - (Number(adminDiscount) || 0)).toLocaleString('en-IN')}
                  </span>
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">
                    {t.adminMessageLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={adminMessage}
                    onChange={(e) => setAdminMessage(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-white border border-brand-greyBorder text-brand-navy text-xs resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAdminAccept(selectedNegotiation)}
                      className="px-4 py-2 rounded bg-brand-navy hover:bg-brand-navyLight text-white font-semibold"
                    >
                      Accept Target (₹{selectedNegotiation.customerExpectedPrice})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdminReject(selectedNegotiation)}
                      className="px-3 py-2 rounded bg-white border border-brand-greyBorder text-brand-slate hover:border-brand-navy font-semibold"
                    >
                      Decline
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingOffer}
                    className="px-5 py-2.5 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-semibold flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.sendOfferBtn}</span>
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                <div className="font-heading font-bold text-xs text-brand-muted uppercase">Offer History Timeline</div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedNegotiation.offers.map((off, idx) => (
                    <div key={idx} className="p-3 rounded bg-brand-grey/50 border border-brand-greyBorder text-xs">
                      <div className="flex justify-between font-bold text-brand-navy">
                        <span>{off.senderName} ({off.offerType})</span>
                        <span className="text-brand-muted text-[10px]">{new Date(off.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-brand-teal font-bold tabular-nums">
                        ₹{off.pricePerUnit}/unit · Total: ₹{off.totalAmount.toLocaleString('en-IN')}
                      </div>
                      {off.message && <div className="text-brand-muted italic">“{off.message}”</div>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: PRODUCT EDIT / CREATE */}
        {isProductModalOpen && editingProduct && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navyDark/75"
            role="dialog"
            aria-modal="true"
            onClick={() => setIsProductModalOpen(false)}
          >
            <form
              onSubmit={handleSaveProduct}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl bg-white border border-brand-greyBorder rounded-lg p-6 sm:p-8 shadow-elevated max-h-[90vh] overflow-y-auto space-y-4 text-xs"
            >
              <h2 className="text-lg font-heading font-bold text-brand-navy border-b border-brand-greyBorder pb-3">
                {editingProduct.name ? 'Edit Product' : 'Add New Product'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-semibold text-brand-navy block mb-1">Product Code *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.code}
                    onChange={(e) => setEditingProduct({ ...editingProduct, code: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                  />
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">Category *</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => {
                      const cat = e.target.value as ProductCategory;
                      const catMeta = PRODUCT_CATEGORIES.find((c) => c.id === cat);
                      setEditingProduct({
                        ...editingProduct,
                        category: cat,
                        categoryNameEn: catMeta?.nameEn || editingProduct.categoryNameEn,
                        categoryNameTa: catMeta?.nameTa || editingProduct.categoryNameTa,
                      });
                    }}
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                  >
                    <option value="cement-rings">Cement Rings</option>
                    <option value="rcc-rings">RCC / Concrete Rings</option>
                    <option value="precast-products">Precast Cement Products</option>
                    <option value="concrete-products">Concrete Products</option>
                    <option value="drainage-civil">Drainage / Civil Construction</option>
                    <option value="other-cement">Other Cement Products</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                  />
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">Name (Tamil) *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.nameTamil}
                    onChange={(e) => setEditingProduct({ ...editingProduct, nameTamil: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-brand-navy block mb-1">Description (English)</label>
                  <textarea
                    rows={2}
                    value={editingProduct.description}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy resize-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">Listed Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.price || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                  />
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">Min Selling Price Floor (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.minAllowedPrice || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        minAllowedPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                  />
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">Bulk Threshold (units)</label>
                  <input
                    type="number"
                    value={editingProduct.bulkThreshold || 20}
                    onChange={(e) => setEditingProduct({ ...editingProduct, bulkThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                  />
                </div>

                <div>
                  <label className="font-semibold text-brand-navy block mb-1">Total Stock</label>
                  <input
                    type="number"
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-brand-navy block mb-1">Image URL</label>
                  <input
                    type="text"
                    value={editingProduct.imageUrl}
                    onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-brand-grey/50 border border-brand-greyBorder text-brand-navy"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <label className="flex items-center gap-2 text-brand-navy cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={editingProduct.isNegotiationEnabled ?? true}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isNegotiationEnabled: e.target.checked })}
                    className="rounded border-brand-greyBorder text-brand-teal focus:ring-brand-teal"
                  />
                  <span>Enable Price Negotiation</span>
                </label>

                <label className="flex items-center gap-2 text-brand-navy cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={editingProduct.isFeatured ?? false}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                    className="rounded border-brand-greyBorder text-brand-teal focus:ring-brand-teal"
                  />
                  <span>Featured on Home Page</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-brand-greyBorder">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 rounded bg-brand-grey text-brand-navy font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-brand-teal hover:bg-brand-tealDark text-white font-semibold"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
