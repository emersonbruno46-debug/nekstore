-- ====================================================================
-- MIGRATION: 20260924000000_init_schema.sql
-- PROJECT: LOJA NEK STORE (Supabase Schema)
-- ====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. STORE SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.store_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  whatsapp_phone TEXT NOT NULL DEFAULT '5538900000000',
  main_city TEXT NOT NULL DEFAULT 'Rio Pardo de Minas',
  main_state TEXT NOT NULL DEFAULT 'MG',
  pix_discount_local NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  pix_discount_other NUMERIC(5,2) NOT NULL DEFAULT 5.00,
  reservation_duration_minutes INTEGER NOT NULL DEFAULT 30,
  low_stock_threshold INTEGER NOT NULL DEFAULT 2,
  whatsapp_template TEXT DEFAULT 'Olá! Gostaria de finalizar o pedido {{order_id}}.',
  ai_monthly_limit INTEGER NOT NULL DEFAULT 40,
  bg_removal_monthly_limit INTEGER NOT NULL DEFAULT 100,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Default Settings if empty
INSERT INTO public.store_settings (id, whatsapp_phone, main_city, main_state, pix_discount_local, pix_discount_other)
VALUES ('default', '5538900000000', 'Rio Pardo de Minas', 'MG', 10.00, 5.00)
ON CONFLICT (id) DO NOTHING;

-- 3. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('feminino', 'masculino', 'unissex')),
  category TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  promotional_price NUMERIC(10,2),
  description TEXT DEFAULT '',
  images TEXT[] DEFAULT '{}',
  featured BOOLEAN DEFAULT false,
  new_arrival BOOLEAN DEFAULT true,
  collection TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PRODUCT VARIANTS TABLE
CREATE TABLE IF NOT EXISTS public.product_variants (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku TEXT UNIQUE NOT NULL,
  color_name TEXT NOT NULL,
  color_value TEXT DEFAULT '#000000',
  size TEXT NOT NULL,
  physical_stock INTEGER NOT NULL DEFAULT 0 CHECK (physical_stock >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY, -- NEK-000125 format
  order_number INTEGER NOT NULL UNIQUE,
  client_name TEXT NOT NULL,
  client_email TEXT,
  client_cpf TEXT,
  client_phone TEXT NOT NULL,
  cep TEXT NOT NULL,
  address TEXT NOT NULL,
  number TEXT NOT NULL,
  complement TEXT,
  bairro TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  cep_validated BOOLEAN DEFAULT false,
  delivery_option TEXT NOT NULL DEFAULT 'retirada_loja',
  payment_method TEXT NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  discount_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'aguardando_contato',
  attendant_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES public.products(id),
  variant_id TEXT NOT NULL REFERENCES public.product_variants(id),
  product_name TEXT NOT NULL,
  color_name TEXT NOT NULL,
  size TEXT NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);

-- 7. STOCK RESERVATIONS TABLE
CREATE TABLE IF NOT EXISTS public.stock_reservations (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  variant_id TEXT NOT NULL REFERENCES public.product_variants(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status TEXT NOT NULL CHECK (status IN ('active', 'converted', 'cancelled', 'expired')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. INVENTORY MOVEMENTS (LEDGER) TABLE
CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
  product_id TEXT NOT NULL,
  variant_id TEXT NOT NULL,
  product_name TEXT,
  variant_info TEXT,
  quantity INTEGER NOT NULL,
  type TEXT NOT NULL,
  previous_stock INTEGER NOT NULL,
  new_stock INTEGER NOT NULL,
  user_admin TEXT NOT NULL DEFAULT 'Admin',
  related_order_id TEXT,
  observation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;

-- Anonymous public read access for catalog (active products & settings)
CREATE POLICY "Public Read Active Products" ON public.products
  FOR SELECT USING (active = true);

CREATE POLICY "Public Read Variants" ON public.product_variants
  FOR SELECT USING (true);

CREATE POLICY "Public Read Store Settings" ON public.store_settings
  FOR SELECT USING (true);

-- Client Insert Order (Allow public to submit order requests)
CREATE POLICY "Public Insert Orders" ON public.orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public Insert Order Items" ON public.order_items
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public Insert Reservations" ON public.stock_reservations
  FOR INSERT WITH CHECK (true);

-- Authenticated Admin Full Control Policies
CREATE POLICY "Admin Full Settings" ON public.store_settings
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Full Products" ON public.products
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Full Variants" ON public.product_variants
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Full Orders" ON public.orders
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Full Order Items" ON public.order_items
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Full Reservations" ON public.stock_reservations
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin Full Ledger" ON public.inventory_movements
  FOR ALL USING (auth.role() = 'authenticated');
