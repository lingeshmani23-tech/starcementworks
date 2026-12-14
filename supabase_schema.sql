-- ==============================================================================
-- STAR CEMENT WORKS (ஸ்டார் சிமெண்ட் ஒர்க்ஸ்) - Supabase Database Schema
-- Includes Full Price Negotiation & Bargaining System
-- Location: Dindigul, Tamil Nadu, India (PIN: 624001)
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_tamil TEXT NOT NULL,
  category TEXT NOT NULL,
  category_name_en TEXT NOT NULL,
  category_name_ta TEXT NOT NULL,
  description TEXT NOT NULL,
  description_tamil TEXT NOT NULL,
  image_url TEXT NOT NULL,
  price NUMERIC,
  has_price BOOLEAN NOT NULL DEFAULT true,
  reference_price NUMERIC,
  min_allowed_price NUMERIC,
  is_negotiation_enabled BOOLEAN NOT NULL DEFAULT true,
  bulk_threshold INTEGER NOT NULL DEFAULT 20,
  unit TEXT NOT NULL DEFAULT 'piece',
  unit_tamil TEXT NOT NULL DEFAULT 'எண்ணிக்கை',
  stock INTEGER NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  specifications_text TEXT,
  specifications_text_tamil TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. PRODUCT VARIANTS TABLE
CREATE TABLE IF NOT EXISTS public.product_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_tamil TEXT,
  diameter TEXT,
  height TEXT,
  thickness TEXT,
  weight TEXT,
  price NUMERIC,
  min_allowed_price NUMERIC,
  stock INTEGER DEFAULT 50,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  order_type TEXT NOT NULL DEFAULT 'standard',
  negotiation_id TEXT,
  is_negotiated BOOLEAN NOT NULL DEFAULT false,
  customer_name TEXT NOT NULL,
  customer_mobile TEXT NOT NULL,
  customer_whatsapp TEXT,
  customer_email TEXT,
  delivery_type TEXT NOT NULL DEFAULT 'delivery',
  delivery_address TEXT,
  delivery_area TEXT,
  delivery_city TEXT DEFAULT 'Dindigul',
  delivery_pincode TEXT DEFAULT '624001',
  order_notes TEXT,
  subtotal NUMERIC,
  has_custom_pricing BOOLEAN DEFAULT false,
  delivery_charge NUMERIC DEFAULT 0,
  delivery_charge_note TEXT,
  discount NUMERIC DEFAULT 0,
  total NUMERIC,
  final_unit_price NUMERIC,
  final_delivery_charge NUMERIC,
  final_discount NUMERIC,
  final_total NUMERIC,
  status TEXT NOT NULL DEFAULT 'NEW',
  status_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_code TEXT,
  product_name TEXT NOT NULL,
  product_name_tamil TEXT,
  variant_id TEXT,
  variant_name TEXT,
  variant_specs TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC,
  negotiated_unit_price NUMERIC,
  total_price NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. NEGOTIATIONS TABLE
CREATE TABLE IF NOT EXISTS public.negotiations (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  order_number TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  customer_mobile TEXT NOT NULL,
  customer_whatsapp TEXT,
  delivery_location TEXT,
  delivery_type TEXT NOT NULL DEFAULT 'delivery',
  product_id TEXT NOT NULL,
  product_code TEXT,
  product_name TEXT NOT NULL,
  product_name_tamil TEXT,
  variant_id TEXT,
  variant_name TEXT,
  variant_specs TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  reference_price NUMERIC,
  min_allowed_price NUMERIC,
  customer_expected_price NUMERIC,
  current_admin_offer_price NUMERIC,
  current_delivery_charge NUMERIC DEFAULT 0,
  current_discount NUMERIC DEFAULT 0,
  current_total NUMERIC,
  final_unit_price NUMERIC,
  final_delivery_charge NUMERIC,
  final_discount NUMERIC,
  final_total NUMERIC,
  status TEXT NOT NULL DEFAULT 'NEGOTIATION_PENDING',
  counter_count INTEGER NOT NULL DEFAULT 0,
  max_counters_allowed INTEGER NOT NULL DEFAULT 3,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. NEGOTIATION OFFERS TABLE (CHRONOLOGICAL HISTORY)
CREATE TABLE IF NOT EXISTS public.negotiation_offers (
  id TEXT PRIMARY KEY,
  negotiation_id TEXT NOT NULL REFERENCES public.negotiations(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL, -- 'CUSTOMER' | 'ADMIN'
  sender_id TEXT,
  sender_name TEXT,
  offer_type TEXT NOT NULL,  -- 'INITIAL_REQUEST' | 'ADMIN_OFFER' | 'CUSTOMER_COUNTER' | 'ADMIN_COUNTER' | 'ACCEPTED' | 'REJECTED'
  price_per_unit NUMERIC NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  delivery_charge NUMERIC NOT NULL DEFAULT 0,
  discount NUMERIC NOT NULL DEFAULT 0,
  total_amount NUMERIC NOT NULL,
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. ADMIN & BUSINESS SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.admin_settings (
  id TEXT PRIMARY KEY DEFAULT 'primary_config',
  business_name TEXT NOT NULL DEFAULT 'STAR CEMENT WORKS',
  business_name_tamil TEXT NOT NULL DEFAULT 'ஸ்டார் சிமெண்ட் ஒர்க்ஸ்',
  phone_primary TEXT NOT NULL DEFAULT '94431 88984',
  phone_secondary TEXT NOT NULL DEFAULT '80989 48884',
  phone_unverified TEXT DEFAULT '93601 51808',
  show_unverified_phone BOOLEAN DEFAULT false,
  whatsapp_number TEXT NOT NULL DEFAULT '9443188984',
  address_display TEXT NOT NULL DEFAULT '📍 Dindigul, Tamil Nadu',
  address_full TEXT NOT NULL DEFAULT 'Address to be confirmed',
  city TEXT NOT NULL DEFAULT 'Dindigul',
  state TEXT NOT NULL DEFAULT 'Tamil Nadu',
  pincode TEXT NOT NULL DEFAULT '624001',
  google_rating NUMERIC DEFAULT 4.9,
  google_review_count INTEGER DEFAULT 39,
  google_business_url TEXT DEFAULT 'https://maps.google.com/?q=Star+Cement+Works+Dindigul',
  delivery_charge_base NUMERIC DEFAULT 0,
  free_delivery_min_amount NUMERIC DEFAULT 0,
  delivery_notes TEXT DEFAULT 'Delivery charges may vary based on quantity and destination. Our team will confirm the final delivery charge.',
  admin_pin TEXT DEFAULT '9443',
  default_bulk_threshold INTEGER DEFAULT 20,
  max_counter_offers INTEGER DEFAULT 3,
  offer_validity_hours INTEGER DEFAULT 24,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.negotiations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.negotiation_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

-- Public RLS Policies:
CREATE POLICY "Public products are viewable by everyone" ON public.products FOR SELECT USING (true);
CREATE POLICY "Public product variants are viewable by everyone" ON public.product_variants FOR SELECT USING (true);
CREATE POLICY "Anyone can create an order" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view their own order with order number" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Anyone can create order items" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view their order items" ON public.order_items FOR SELECT USING (true);
CREATE POLICY "Anyone can create a negotiation" ON public.negotiations FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view negotiation with id or order number" ON public.negotiations FOR SELECT USING (true);
CREATE POLICY "Anyone can update negotiation" ON public.negotiations FOR UPDATE USING (true);
CREATE POLICY "Anyone can insert negotiation offers" ON public.negotiation_offers FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view negotiation offers" ON public.negotiation_offers FOR SELECT USING (true);
CREATE POLICY "Public settings are viewable by everyone" ON public.admin_settings FOR SELECT USING (true);

-- Admin full access
CREATE POLICY "Admin full access on products" ON public.products FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access on product_variants" ON public.product_variants FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access on orders" ON public.orders FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access on order_items" ON public.order_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access on negotiations" ON public.negotiations FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access on negotiation_offers" ON public.negotiation_offers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access on settings" ON public.admin_settings FOR ALL USING (auth.role() = 'authenticated');

-- Indexes
CREATE INDEX IF NOT EXISTS idx_negotiations_order_id ON public.negotiations(order_id);
CREATE INDEX IF NOT EXISTS idx_negotiations_status ON public.negotiations(status);
CREATE INDEX IF NOT EXISTS idx_negotiations_mobile ON public.negotiations(customer_mobile);
CREATE INDEX IF NOT EXISTS idx_negotiation_offers_neg_id ON public.negotiation_offers(negotiation_id);
