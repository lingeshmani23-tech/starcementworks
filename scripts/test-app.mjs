import { DEFAULT_BUSINESS_CONFIG, generateWhatsAppOrderMessage, formatWhatsAppNumber, formatTelLink } from '../src/config/businessConfig.ts';
import { INITIAL_PRODUCTS, PRODUCT_CATEGORIES } from '../src/data/initialData.ts';
import { translations } from '../src/i18n/translations.ts';

console.log('================================================================');
console.log('STAR CEMENT WORKS - Automated Verification Suite');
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

// 1. Business Configuration Verification
console.log('\n--- 1. Business Configuration Verification ---');
assert(DEFAULT_BUSINESS_CONFIG.businessName === 'STAR CEMENT WORKS', 'Business name is STAR CEMENT WORKS');
assert(DEFAULT_BUSINESS_CONFIG.businessNameTamil === 'ஸ்டார் சிமெண்ட் ஒர்க்ஸ்', 'Business Tamil name is correct');
assert(DEFAULT_BUSINESS_CONFIG.phonePrimary === '94431 88984', 'Primary phone is 94431 88984 (from shop board)');
assert(DEFAULT_BUSINESS_CONFIG.phoneSecondary === '80989 48884', 'Secondary phone is 80989 48884 (from shop board)');
assert(DEFAULT_BUSINESS_CONFIG.phoneUnverified === '93601 51808', 'Unverified phone is 93601 51808 (held in admin)');
assert(DEFAULT_BUSINESS_CONFIG.showUnverifiedPhone === false, 'Unverified phone is hidden by default');
assert(DEFAULT_BUSINESS_CONFIG.addressDisplay === '📍 Dindigul, Tamil Nadu', 'Address displays as 📍 Dindigul, Tamil Nadu');
assert(DEFAULT_BUSINESS_CONFIG.addressFull === 'Address to be confirmed', 'Address full is Address to be confirmed');
assert(DEFAULT_BUSINESS_CONFIG.googleRating === 4.9, 'Google rating is 4.9/5');
assert(DEFAULT_BUSINESS_CONFIG.googleReviewCount === 39, 'Google review count is 39');
assert(DEFAULT_BUSINESS_CONFIG.pincode === '624001', 'Pincode is 624001');

// 2. Phone Formatter Tests
console.log('\n--- 2. Phone Link & WhatsApp Formatters ---');
assert(formatTelLink('94431 88984') === 'tel:+919443188984', 'formatTelLink generates tel:+919443188984');
assert(formatWhatsAppNumber('94431 88984') === '919443188984', 'formatWhatsAppNumber generates 919443188984');

// 3. WhatsApp Order Message Construction
console.log('\n--- 3. WhatsApp Order Generation ---');
const sampleOrder = {
  orderNumber: 'SCW-2026-1234',
  customer: {
    fullName: 'Ramesh Kumar',
    mobile: '9842112345',
    whatsapp: '9842112345',
    deliveryType: 'delivery',
    address: 'Plot 42, Palani Road',
    area: 'Palani Road',
    city: 'Dindigul',
    pincode: '624001',
    notes: 'Please call before delivery',
  },
  items: [
    {
      productName: 'Precast Cement Ring (Well & Drainage)',
      variantSpecs: 'Dia: 4 Feet | H: 1 Foot | Thk: 2.5 inches',
      quantity: 2,
      unitPrice: 700,
      totalPrice: 1400,
    },
  ],
  subtotal: 1400,
  hasCustomPricing: false,
  deliveryCharge: 0,
  total: 1400,
};

const waMsg = generateWhatsAppOrderMessage(sampleOrder);
assert(waMsg.includes('NEW ORDER – STAR CEMENT WORKS'), 'WhatsApp message contains header');
assert(waMsg.includes('SCW-2026-1234'), 'WhatsApp message contains Order ID');
assert(waMsg.includes('Ramesh Kumar'), 'WhatsApp message contains Customer Name');
assert(waMsg.includes('Precast Cement Ring'), 'WhatsApp message contains product name');
assert(waMsg.includes('Plot 42, Palani Road'), 'WhatsApp message contains delivery address');
assert(waMsg.includes('Please call before delivery'), 'WhatsApp message contains customer notes');

// 4. Products & Categories Integrity
console.log('\n--- 4. Product Catalog Integrity ---');
assert(INITIAL_PRODUCTS.length >= 6, 'At least 6 initial verified products available');
assert(PRODUCT_CATEGORIES.length === 7, '7 category filters available (all + 6 categories)');
INITIAL_PRODUCTS.forEach((p) => {
  assert(Boolean(p.id && p.name && p.nameTamil && p.category && p.description && p.imageUrl), `Product ${p.code} (${p.name}) has complete metadata`);
});

// 5. Bilingual Translations Check
console.log('\n--- 5. Bilingual Translations Check ---');
const enKeys = Object.keys(translations.en);
const taKeys = Object.keys(translations.ta);
assert(enKeys.length === taKeys.length, `Translations key parity: EN (${enKeys.length}) === TA (${taKeys.length})`);
assert(translations.en.heroTitle.includes('Dindigul'), 'English hero title contains Dindigul');
assert(translations.ta.heroTitle.includes('திண்டுக்கல்'), 'Tamil hero title contains திண்டுக்கல்');

console.log('\n================================================================');
console.log(`SUMMARY: ${passedTests} / ${totalTests} tests passed successfully!`);
console.log('================================================================');
