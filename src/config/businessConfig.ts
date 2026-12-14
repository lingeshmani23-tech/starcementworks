import { AdminSettings, Negotiation, Branch } from '../types/index';

export const DINDIGUL_BRANCHES: Branch[] = [
  {
    id: 'dindigul-branch-1',
    name: 'Branch 1 — Main Yard (Palani Road)',
    nameTamil: 'கிளை 1 — பிரதான தளம் (பழனி ரோடு)',
    tagline: 'Main Precast Manufacturing Yard & Head Office',
    taglineTamil: 'பிரதான தயாரிப்பு தளம் மற்றும் தலைமை அலுவலகம்',
    address: 'Palani Road, Near Bypass Junction, Dindigul, Tamil Nadu',
    addressTamil: 'பழனி ரோடு, பைபாஸ் அருகில், திண்டுக்கல்',
    city: 'Dindigul',
    pincode: '624001',
    phone: '94431 88984',
    whatsapp: '9443188984',
    openingHours: 'Mon – Sat: 8:00 AM – 7:30 PM | Sun: On Call',
    googleMapsUrl: 'https://maps.google.com/?q=Star+Cement+Works+Palani+Road+Dindigul',
    isMainBranch: true,
  },
  {
    id: 'dindigul-branch-2',
    name: 'Branch 2 — Commercial Yard (Nattam Road)',
    nameTamil: 'கிளை 2 — வர்த்தக தளம் (நத்தம் ரோடு)',
    tagline: 'Sales Office & Precast Dispatch Yard',
    taglineTamil: 'விற்பனை அலுவலகம் மற்றும் விநியோக மையம்',
    address: 'Nattam Road, Near Bye-Pass, Dindigul, Tamil Nadu',
    addressTamil: 'நத்தம் ரோடு, பைபாஸ் அருகில், திண்டுக்கல்',
    city: 'Dindigul',
    pincode: '624001',
    phone: '80989 48884',
    whatsapp: '9443188984',
    openingHours: 'Mon – Sat: 8:00 AM – 7:30 PM | Sun: Closed',
    googleMapsUrl: 'https://maps.google.com/?q=Star+Cement+Works+Nattam+Road+Dindigul',
    isMainBranch: false,
  },
];

export const DEFAULT_BUSINESS_CONFIG: AdminSettings = {
  businessName: 'STAR CEMENT WORKS',
  businessNameTamil: 'ஸ்டார் சிமெண்ட் ஒர்க்ஸ்',
  phonePrimary: '94431 88984',
  phoneSecondary: '80989 48884',
  phoneUnverified: '93601 51808',
  showUnverifiedPhone: false,
  whatsappNumber: '9443188984',
  addressDisplay: 'Dindigul, Tamil Nadu',
  addressFull: 'Star Cement Works, Dindigul, Tamil Nadu - 624001',
  city: 'Dindigul',
  state: 'Tamil Nadu',
  pincode: '624001',
  googleRating: 4.9,
  googleReviewCount: 39,
  googleBusinessUrl: 'https://maps.google.com/?q=Star+Cement+Works+Dindigul',
  deliveryChargeBase: 0,
  freeDeliveryMinAmount: 0,
  deliveryNotes: 'Delivery charges may vary based on quantity and destination. Our team will confirm the final delivery charge.',
  adminPin: '9443',
  defaultBulkThreshold: 20,
  maxCounterOffers: 3,
  offerValidityHours: 24,
};

/**
 * Format a phone number for tel: links (stripping spaces, adding country code if needed)
 */
export function formatTelLink(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `tel:+91${digits}`;
  }
  return `tel:${digits}`;
}

/**
 * Clean phone number for WhatsApp wa.me link
 */
export function formatWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

/**
 * Construct pre-formatted WhatsApp order message matching exact requirements
 */
export function generateWhatsAppOrderMessage(order: {
  orderNumber: string;
  selectedBranch?: Branch;
  customer: {
    fullName: string;
    mobile: string;
    whatsapp?: string;
    deliveryType: 'delivery' | 'pickup';
    selectedBranchName?: string;
    address?: string;
    area?: string;
    city?: string;
    pincode?: string;
    notes?: string;
  };
  items: Array<{
    productName: string;
    productNameTamil?: string;
    variantName?: string;
    variantSpecs?: string;
    quantity: number;
    unitPrice?: number;
    totalPrice?: number;
  }>;
  subtotal?: number;
  hasCustomPricing?: boolean;
  deliveryCharge?: number;
  discount?: number;
  total?: number;
}): string {
  const branchName = order.selectedBranch?.name || order.customer.selectedBranchName || DINDIGUL_BRANCHES[0].name;

  const itemsText = order.items
    .map((item, idx) => {
      const spec = item.variantSpecs || item.variantName ? ` (${item.variantSpecs || item.variantName})` : '';
      const priceText = item.unitPrice ? ` - ₹${item.unitPrice * item.quantity}` : ' - Price on request';
      return `${idx + 1}. *${item.productName}*${spec} × ${item.quantity}${priceText}`;
    })
    .join('\n');

  const discountText = order.discount ? `Discount: -₹${order.discount.toLocaleString('en-IN')}\n` : '';
  const pricingSection = order.hasCustomPricing || !order.total
    ? 'Subtotal: Price to be confirmed by Star Cement Works\nDelivery: Final charge to be confirmed based on distance & weight\n*Total: To be confirmed*'
    : `Subtotal: ₹${order.subtotal?.toLocaleString('en-IN')}\nDelivery Charge: ${order.deliveryCharge ? `₹${order.deliveryCharge}` : 'To be confirmed'}\n${discountText}*Total: ₹${order.total?.toLocaleString('en-IN')}*`;

  const notesText = order.customer.notes ? `\n\n*Customer Notes:* ${order.customer.notes}` : '';

  return `*NEW ORDER – STAR CEMENT WORKS*
----------------------------------------
*Order ID:* ${order.orderNumber}
*Selected Branch:* ${branchName}
*Customer Name:* ${order.customer.fullName}
*Mobile:* ${order.customer.mobile}
*WhatsApp:* ${order.customer.whatsapp || order.customer.mobile}
*Delivery/Pickup:* ${order.customer.deliveryType === 'delivery' ? 'Site Delivery' : 'Shop Pickup'}
*Details:* ${order.customer.deliveryType === 'delivery' ? order.customer.address + ', ' + (order.customer.area ? order.customer.area + ', ' : '') + (order.customer.city || 'Dindigul') + ' - ' + (order.customer.pincode || '624001') : 'Pickup from ' + branchName}

*PRODUCTS:*
${itemsText}

----------------------------------------
${pricingSection}${notesText}
----------------------------------------
_Order placed via Star Cement Works Online Portal_`;
}

/**
 * Generate Customer WhatsApp message for Price Negotiation
 */
export function generateWhatsAppNegotiationMessage(negotiation: Negotiation, latestMessage?: string): string {
  const specText = negotiation.variantSpecs || negotiation.variantName ? ` (${negotiation.variantSpecs || negotiation.variantName})` : '';
  const customerRequested = negotiation.customerExpectedPrice ? `₹${negotiation.customerExpectedPrice}/unit` : 'Best Bulk Quote Requested';
  const currentOffer = negotiation.currentAdminOfferPrice ? `₹${negotiation.currentAdminOfferPrice}/unit` : 'Awaiting Business Quote';

  return `*STAR CEMENT WORKS – PRICE NEGOTIATION*
----------------------------------------
*Negotiation ID:* ${negotiation.id}
*Order ID:* ${negotiation.orderNumber}
*Customer:* ${negotiation.customerName}
*Product:* ${negotiation.productName}${specText}
*Quantity:* ${negotiation.quantity} units

*Customer Requested Price:* ${customerRequested}
*Current Star Cement Works Offer:* ${currentOffer}
*Delivery Location:* ${negotiation.deliveryLocation}
*Status:* ${negotiation.status}

*Message:* ${latestMessage || 'I would like to discuss the best price for this order.'}
----------------------------------------
_Generated via Star Cement Works Online Portal_`;
}

/**
 * Generate Admin Alert WhatsApp message for new Price Negotiation
 */
export function generateAdminNegotiationAlertMessage(negotiation: Negotiation, initialMessage?: string): string {
  return `*NEW PRICE NEGOTIATION REQUEST*
----------------------------------------
*Negotiation ID:* ${negotiation.id}
*Order ID:* ${negotiation.orderNumber}
*Customer:* ${negotiation.customerName}
*Phone:* ${negotiation.customerMobile}
*Product:* ${negotiation.productName}
*Quantity:* ${negotiation.quantity}
*Requested Price:* ${negotiation.customerExpectedPrice ? `₹${negotiation.customerExpectedPrice}/unit` : 'Quote Requested'}
*Delivery Location:* ${negotiation.deliveryLocation}

*Customer Message:*
"${initialMessage || 'Special bulk price requested.'}"

Please review in Admin Dashboard and send an offer.`;
}
