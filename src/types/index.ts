export type Language = 'en' | 'ta';

export type ProductCategory = 
  | 'cement-rings'
  | 'rcc-rings'
  | 'precast-products'
  | 'concrete-products'
  | 'drainage-civil'
  | 'other-cement';

export interface ProductVariant {
  id: string;
  name: string;
  nameTamil?: string;
  diameter?: string; // e.g., "3 Feet", "4 Feet", "36 inches"
  height?: string;   // e.g., "1 Foot", "1.5 Feet"
  thickness?: string;// e.g., "2 inches", "3 inches"
  weight?: string;   // e.g., "85 kg" (optional)
  price?: number;    // In INR. If null/undefined, shows "Contact for price"
  minAllowedPrice?: number; // Minimum price threshold protection
  stock?: number;    // available units or null for on-demand
  isDefault?: boolean;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  nameTamil: string;
  category: ProductCategory;
  categoryNameEn: string;
  categoryNameTa: string;
  description: string;
  descriptionTamil: string;
  imageUrl: string;
  price?: number;            // Listed / Base price
  hasPrice: boolean;         // If true, price is configured; if false, "Contact for price"
  referencePrice?: number;   // Standard reference price for negotiation
  minAllowedPrice?: number;  // Floor price protection (never shown to customer)
  isNegotiationEnabled?: boolean; // Can customer negotiate price?
  bulkThreshold?: number;    // Quantity threshold to trigger bulk discount prompt
  isBulkNegotiationOnly?: boolean;
  unit: string;              // e.g., "piece", "ring", "meter", "set"
  unitTamil: string;
  variants: ProductVariant[];
  stock: number;             // Overall stock
  isActive: boolean;
  isFeatured?: boolean;
  specificationsText?: string;
  specificationsTextTamil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string;                // unique cart item key (productId + variantId)
  product: Product;
  selectedVariant?: ProductVariant;
  quantity: number;
  expectedUnitPrice?: number;// Customer's target price per unit if negotiating
  negotiationNote?: string;
}

export type OrderDeliveryType = 'delivery' | 'pickup';

export type OrderStatus = 
  | 'NEW'
  | 'NEGOTIATION_PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';

export type OrderType = 'standard' | 'negotiation';

export interface Branch {
  id: string;                  // e.g. "dindigul-palani-rd" or "dindigul-nattam-rd"
  name: string;                // e.g. "Branch 1 - Main Yard (Palani Road)"
  nameTamil: string;           // e.g. "கிளை 1 - பிரதான தளம் (பழனி ரோடு)"
  tagline: string;
  taglineTamil?: string;
  address: string;
  addressTamil?: string;
  city: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  openingHours: string;
  googleMapsUrl: string;
  isMainBranch?: boolean;
}

export interface CustomerInfo {
  fullName: string;
  mobile: string;
  whatsapp: string;
  email?: string;
  deliveryType: OrderDeliveryType;
  selectedBranch?: Branch;     // Selected franchise branch
  selectedBranchId?: string;
  selectedBranchName?: string;
  address: string;
  area: string;
  city: string;
  pincode: string;
  notes?: string;
}

export interface OrderItem {
  productId: string;
  productCode: string;
  productName: string;
  productNameTamil: string;
  variantId?: string;
  variantName?: string;
  variantSpecs?: string;
  quantity: number;
  unitPrice?: number;
  negotiatedUnitPrice?: number;
  totalPrice?: number;
}

export interface Order {
  id: string;                // e.g. "SCW-2026-8942"
  orderNumber: string;
  orderType?: OrderType;     // 'standard' | 'negotiation'
  negotiationId?: string;    // Linked negotiation record if any
  isNegotiated?: boolean;
  selectedBranch?: Branch;   // Linked Branch
  selectedBranchId?: string;
  selectedBranchName?: string;
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal?: number;
  hasCustomPricing: boolean; // if any item has unconfigured price
  deliveryCharge: number;
  deliveryChargeNote?: string;
  discount?: number;
  total?: number;
  finalUnitPrice?: number;
  finalDeliveryCharge?: number;
  finalDiscount?: number;
  finalTotal?: number;
  status: OrderStatus;
  statusNotes?: string;
  createdAt: string;
  updatedAt: string;
}

// -------------------------------------------------------------
// NEGOTIATION DATA STRUCTURES
// -------------------------------------------------------------
export type NegotiationStatus = 
  | 'NEGOTIATION_PENDING'
  | 'CUSTOMER_OFFERED'
  | 'ADMIN_COUNTERED'
  | 'CUSTOMER_COUNTERED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'EXPIRED';

export type OfferSenderType = 'CUSTOMER' | 'ADMIN';

export type OfferType = 
  | 'INITIAL_REQUEST'
  | 'ADMIN_OFFER'
  | 'CUSTOMER_COUNTER'
  | 'ADMIN_COUNTER'
  | 'ACCEPTED'
  | 'REJECTED';

export interface NegotiationOffer {
  id: string;
  negotiationId: string;
  senderType: OfferSenderType;
  senderId?: string;
  senderName?: string;
  offerType: OfferType;
  pricePerUnit: number;
  quantity: number;
  deliveryCharge: number;
  discount: number;
  totalAmount: number;
  message: string;
  createdAt: string;
}

export interface Negotiation {
  id: string;                  // e.g. "NEG-2026-4821"
  orderId: string;             // Linked order ID (e.g. "SCW-2026-8942")
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerMobile: string;
  customerWhatsapp: string;
  deliveryLocation: string;
  deliveryType: OrderDeliveryType;
  productId: string;
  productCode: string;
  productName: string;
  productNameTamil?: string;
  variantId?: string;
  variantName?: string;
  variantSpecs?: string;
  quantity: number;
  referencePrice?: number;     // Original listed base price
  minAllowedPrice?: number;    // Hidden floor price protection
  customerExpectedPrice?: number;
  currentAdminOfferPrice?: number;
  currentDeliveryCharge?: number;
  currentDiscount?: number;
  currentTotal?: number;
  finalUnitPrice?: number;
  finalDeliveryCharge?: number;
  finalDiscount?: number;
  finalTotal?: number;
  status: NegotiationStatus;
  counterCount: number;        // Number of counter-offers by customer
  maxCountersAllowed: number;  // Max counter attempts before lockdown
  offers: NegotiationOffer[];
  expiresAt?: string;          // Offer expiry timestamp
  createdAt: string;
  updatedAt: string;
}

export interface AdminSettings {
  businessName: string;
  businessNameTamil: string;
  phonePrimary: string;
  phoneSecondary: string;
  phoneUnverified: string;
  showUnverifiedPhone: boolean;
  whatsappNumber: string;
  addressDisplay: string;
  addressFull: string;
  city: string;
  state: string;
  pincode: string;
  googleRating: number;
  googleReviewCount: number;
  googleBusinessUrl: string;
  deliveryChargeBase: number;
  freeDeliveryMinAmount: number;
  deliveryNotes: string;
  adminPin: string;
  defaultBulkThreshold: number; // e.g., 20 items for bulk detection
  maxCounterOffers: number;     // e.g., 3 counter attempts
  offerValidityHours: number;   // e.g., 24 hours
}
