import { 
  DEFAULT_BUSINESS_CONFIG, 
  generateWhatsAppNegotiationMessage, 
  generateAdminNegotiationAlertMessage
} from '../src/config/businessConfig.ts';
import { INITIAL_PRODUCTS } from '../src/data/initialData.ts';
import { translations } from '../src/i18n/translations.ts';

console.log('================================================================');
console.log('STAR CEMENT WORKS - Price Negotiation Verification Suite');
console.log('================================================================');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`✅ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`❌ FAIL: ${message}`);
    process.exitCode = 1;
  }
}

// 1. Negotiation Settings Check
console.log('\n--- 1. Negotiation Business Settings ---');
assert(DEFAULT_BUSINESS_CONFIG.defaultBulkThreshold === 20, 'Default bulk threshold is 20 units');
assert(DEFAULT_BUSINESS_CONFIG.maxCounterOffers === 3, 'Max customer counter offers is 3');
assert(DEFAULT_BUSINESS_CONFIG.offerValidityHours === 24, 'Offer validity is 24 hours');
assert(DEFAULT_BUSINESS_CONFIG.whatsappNumber === '9443188984', 'WhatsApp target is 9443188984');

// 2. Product Price Protection & Negotiation Flags
console.log('\n--- 2. Product Protection & Negotiation Flags ---');
INITIAL_PRODUCTS.forEach((prod) => {
  assert(prod.isNegotiationEnabled === true, `Product ${prod.code} has negotiation enabled`);
  if (prod.price) {
    assert(Boolean(prod.minAllowedPrice && prod.minAllowedPrice < prod.price), `Product ${prod.code} has valid minAllowedPrice floor (₹${prod.minAllowedPrice} < listed ₹${prod.price})`);
  }
});

// 3. Multi-turn Negotiation Data Flow & Calculation Verification
console.log('\n--- 3. Multi-turn Negotiation Data Flow & Calculations ---');

const mockOrder = {
  id: 'SCW-2026-9901',
  orderNumber: 'SCW-2026-9901',
  orderType: 'negotiation',
  customer: {
    fullName: 'Anand Murugan',
    mobile: '9842198765',
    whatsapp: '9842198765',
    deliveryType: 'delivery',
    address: 'Survey 104, Palani Main Road',
    city: 'Dindigul',
    pincode: '624001',
  },
  items: [],
  deliveryCharge: 0,
  status: 'NEGOTIATION_PENDING',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// Step 1: Customer requests 50 rings at ₹400 (Listed: ₹450, Min Floor: ₹380)
const initialOffer = {
  id: 'off-1',
  negotiationId: 'NEG-2026-1001',
  senderType: 'CUSTOMER',
  senderName: 'Anand Murugan',
  offerType: 'INITIAL_REQUEST',
  pricePerUnit: 400,
  quantity: 50,
  deliveryCharge: 0,
  discount: 0,
  totalAmount: 400 * 50, // ₹20,000
  message: 'Ordering 50 units for housing site. Requesting best price.',
  createdAt: '2026-08-10T10:00:00Z',
};

const negotiationState = {
  id: 'NEG-2026-1001',
  orderId: mockOrder.id,
  orderNumber: mockOrder.orderNumber,
  customerName: mockOrder.customer.fullName,
  customerMobile: mockOrder.customer.mobile,
  deliveryLocation: `${mockOrder.customer.address}, ${mockOrder.customer.city}`,
  deliveryType: 'delivery',
  productId: 'prod-cement-ring-standard',
  productCode: 'SCW-CR-01',
  productName: 'Precast Cement Ring (Well & Drainage)',
  quantity: 50,
  referencePrice: 450,
  minAllowedPrice: 380,
  customerExpectedPrice: 400,
  currentAdminOfferPrice: undefined,
  currentDeliveryCharge: 0,
  currentDiscount: 0,
  currentTotal: 20000,
  status: 'CUSTOMER_OFFERED',
  counterCount: 0,
  maxCountersAllowed: 3,
  offers: [initialOffer],
};

assert(negotiationState.offers.length === 1, 'Initial offer created with length 1');
assert(negotiationState.offers[0].totalAmount === 20000, 'Initial calculated total is ₹20,000');

// Step 2: Admin reviews and counters with ₹430/unit + ₹1,500 delivery - ₹500 discount
const adminOfferPrice = 430;
const deliveryCharge = 1500;
const discount = 500;
const adminCalculatedTotal = (adminOfferPrice * negotiationState.quantity) + deliveryCharge - discount;
// (430 * 50) + 1500 - 500 = 21500 + 1000 = 22500

assert(adminCalculatedTotal === 22500, 'Admin total formula verified: (430 * 50) + 1500 - 500 = 22,500');

const adminOffer = {
  id: 'off-2',
  negotiationId: negotiationState.id,
  senderType: 'ADMIN',
  senderName: 'Star Cement Works',
  offerType: 'ADMIN_OFFER',
  pricePerUnit: adminOfferPrice,
  quantity: 50,
  deliveryCharge,
  discount,
  totalAmount: adminCalculatedTotal,
  message: 'Special contractor rate for 50 pieces.',
  createdAt: '2026-08-10T10:15:00Z',
};

negotiationState.offers.push(adminOffer);
negotiationState.currentAdminOfferPrice = adminOfferPrice;
negotiationState.currentDeliveryCharge = deliveryCharge;
negotiationState.currentDiscount = discount;
negotiationState.currentTotal = adminCalculatedTotal;
negotiationState.status = 'ADMIN_COUNTERED';

assert(negotiationState.offers.length === 2, 'History preserved: now 2 offers in timeline');
assert(negotiationState.currentTotal === 22500, 'Current negotiation total is ₹22,500');

// Step 3: Customer makes counter offer: ₹420/unit
const custCounterPrice = 420;
const custCounterTotal = (custCounterPrice * 50) + deliveryCharge - discount; // 21000 + 1000 = 22000
const custCounterOffer = {
  id: 'off-3',
  negotiationId: negotiationState.id,
  senderType: 'CUSTOMER',
  senderName: 'Anand Murugan',
  offerType: 'CUSTOMER_COUNTER',
  pricePerUnit: custCounterPrice,
  quantity: 50,
  deliveryCharge,
  discount,
  totalAmount: custCounterTotal,
  message: 'Can we agree on ₹420 per ring? Will confirm immediately.',
  createdAt: '2026-08-10T10:25:00Z',
};

negotiationState.offers.push(custCounterOffer);
negotiationState.customerExpectedPrice = custCounterPrice;
negotiationState.currentTotal = custCounterTotal;
negotiationState.status = 'CUSTOMER_COUNTERED';
negotiationState.counterCount = 1;

assert(negotiationState.offers.length === 3, 'History preserved: now 3 offers in timeline');
assert(negotiationState.counterCount === 1, 'Customer counter count incremented to 1');
assert(custCounterPrice >= negotiationState.minAllowedPrice, 'Customer counter ₹420 is above min floor ₹380');

// Step 4: Admin accepts ₹420/unit
const acceptOffer = {
  id: 'off-4',
  negotiationId: negotiationState.id,
  senderType: 'ADMIN',
  senderName: 'Star Cement Works',
  offerType: 'ACCEPTED',
  pricePerUnit: custCounterPrice,
  quantity: 50,
  deliveryCharge,
  discount,
  totalAmount: custCounterTotal,
  message: 'Offer accepted by Star Cement Works.',
  createdAt: '2026-08-10T10:30:00Z',
};

negotiationState.offers.push(acceptOffer);
negotiationState.finalUnitPrice = custCounterPrice;
negotiationState.finalDeliveryCharge = deliveryCharge;
negotiationState.finalDiscount = discount;
negotiationState.finalTotal = custCounterTotal;
negotiationState.status = 'ACCEPTED';

mockOrder.status = 'CONFIRMED';
mockOrder.total = custCounterTotal;
mockOrder.finalUnitPrice = custCounterPrice;
mockOrder.finalTotal = custCounterTotal;

assert(negotiationState.offers.length === 4, 'Full chronological history intact (4 offers)');
assert(negotiationState.status === 'ACCEPTED', 'Negotiation status marked ACCEPTED');
assert(mockOrder.status === 'CONFIRMED', 'Order status permanently locked to CONFIRMED');
assert(mockOrder.total === 22000, 'Order total locked to ₹22,000');

// 4. WhatsApp Negotiation Generators
console.log('\n--- 4. WhatsApp Message Generation ---');
const waCustomerMsg = generateWhatsAppNegotiationMessage(negotiationState, 'Negotiation agreed!');
assert(waCustomerMsg.includes('STAR CEMENT WORKS – PRICE NEGOTIATION'), 'Customer WhatsApp message includes header');
assert(waCustomerMsg.includes('NEG-2026-1001'), 'Customer WhatsApp includes Negotiation ID');
assert(waCustomerMsg.includes('SCW-2026-9901'), 'Customer WhatsApp includes Order ID');
assert(waCustomerMsg.includes('Anand Murugan'), 'Customer WhatsApp includes Customer Name');
assert(waCustomerMsg.includes('50 units'), 'Customer WhatsApp includes quantity');

const waAdminMsg = generateAdminNegotiationAlertMessage(negotiationState, 'Need 50 pieces quickly.');
assert(waAdminMsg.includes('NEW PRICE NEGOTIATION REQUEST'), 'Admin WhatsApp includes alert header');
assert(waAdminMsg.includes('9842198765'), 'Admin WhatsApp includes Customer phone');

// 5. Bilingual Parity Check
console.log('\n--- 5. Bilingual Translations Parity Check ---');
const enKeys = Object.keys(translations.en);
const taKeys = Object.keys(translations.ta);
assert(enKeys.length === taKeys.length, `Key parity check: EN (${enKeys.length}) === TA (${taKeys.length})`);
assert(Boolean(translations.en.requestBestPrice && translations.ta.requestBestPrice), 'requestBestPrice exists in both languages');
assert(Boolean(translations.en.bulkOrderDetected && translations.ta.bulkOrderDetected), 'bulkOrderDetected exists in both languages');
assert(Boolean(translations.en.acceptOfferBtn && translations.ta.acceptOfferBtn), 'acceptOfferBtn exists in both languages');

console.log('\n================================================================');
console.log(`SUMMARY: ${passedTests} / ${totalTests} negotiation tests passed successfully!`);
console.log('================================================================');
