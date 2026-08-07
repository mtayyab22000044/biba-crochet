-- PRODUCTS: sale + merchandising fields
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS original_price numeric,
  ADD COLUMN IF NOT EXISTS sale_price numeric,
  ADD COLUMN IF NOT EXISTS discount_percentage integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sale_active boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS bestseller boolean NOT NULL DEFAULT false;

-- ORDERS: full checkout details
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS present_address jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS shipping_address jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS postal_code text,
  ADD COLUMN IF NOT EXISTS payment_method text NOT NULL DEFAULT 'cod',
  ADD COLUMN IF NOT EXISTS transaction_id text,
  ADD COLUMN IF NOT EXISTS discount numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS shipping_fee numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS order_status text NOT NULL DEFAULT 'Order Received',
  ADD COLUMN IF NOT EXISTS customer_notes text;

CREATE INDEX IF NOT EXISTS orders_user_id_idx ON public.orders (user_id);

CREATE POLICY "Customers can view their own orders"
  ON public.orders FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can update orders"
  ON public.orders FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- PROFILES
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  full_name text,
  email text,
  phone text,
  present_address jsonb NOT NULL DEFAULT '{}'::jsonb,
  saved_shipping_addresses jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own profile"
  ON public.profiles FOR ALL TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- WISHLIST
CREATE TABLE public.wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);
GRANT SELECT, INSERT, DELETE ON public.wishlist_items TO authenticated;
GRANT ALL ON public.wishlist_items TO service_role;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own wishlist"
  ON public.wishlist_items FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- REVIEWS
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid,
  customer_name text NOT NULL,
  rating integer NOT NULL,
  review_text text,
  image_url text,
  verified_purchase boolean NOT NULL DEFAULT false,
  approved boolean NOT NULL DEFAULT false,
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.reviews_validate()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.rating < 1 OR NEW.rating > 5 THEN
    RAISE EXCEPTION 'Rating must be between 1 and 5';
  END IF;
  IF length(coalesce(NEW.customer_name, '')) < 2 OR length(NEW.customer_name) > 100 THEN
    RAISE EXCEPTION 'Reviewer name must be 2-100 characters';
  END IF;
  IF length(coalesce(NEW.review_text, '')) > 1500 THEN
    RAISE EXCEPTION 'Review text is too long';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER reviews_validate_trigger
  BEFORE INSERT OR UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.reviews_validate();

CREATE POLICY "Approved reviews are publicly viewable"
  ON public.reviews FOR SELECT USING (approved = true);
CREATE POLICY "Authors can view their own reviews"
  ON public.reviews FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all reviews"
  ON public.reviews FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Anyone can submit a review"
  ON public.reviews FOR INSERT
  WITH CHECK (approved = false AND featured = false);
CREATE POLICY "Admins can moderate reviews"
  ON public.reviews FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete reviews"
  ON public.reviews FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- SHOP SETTINGS (single row)
CREATE TABLE public.shop_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  whatsapp_number text NOT NULL DEFAULT '923328711125',
  jazzcash_account_name text NOT NULL DEFAULT 'Biba Crochet',
  jazzcash_account_number text NOT NULL DEFAULT '',
  easypaisa_account_name text NOT NULL DEFAULT 'Biba Crochet',
  easypaisa_account_number text NOT NULL DEFAULT '',
  shipping_fee numeric NOT NULL DEFAULT 250,
  sale_start_date timestamptz NOT NULL DEFAULT now(),
  sale_end_date timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  max_discount integer NOT NULL DEFAULT 45,
  sale_enabled boolean NOT NULL DEFAULT true,
  retailer_email text NOT NULL DEFAULT 'mte.tayyab@mail.com',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.shop_settings TO authenticated;
GRANT ALL ON public.shop_settings TO service_role;
ALTER TABLE public.shop_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read settings"
  ON public.shop_settings FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert settings"
  ON public.shop_settings FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update settings"
  ON public.shop_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.shop_settings (id) VALUES (true) ON CONFLICT (id) DO NOTHING;

-- Public-safe settings (no retailer email)
CREATE OR REPLACE FUNCTION public.get_public_shop_settings()
RETURNS TABLE (
  whatsapp_number text,
  jazzcash_account_name text,
  jazzcash_account_number text,
  easypaisa_account_name text,
  easypaisa_account_number text,
  shipping_fee numeric,
  sale_start_date timestamptz,
  sale_end_date timestamptz,
  max_discount integer,
  sale_enabled boolean
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT whatsapp_number, jazzcash_account_name, jazzcash_account_number,
         easypaisa_account_name, easypaisa_account_number, shipping_fee,
         sale_start_date, sale_end_date, max_discount, sale_enabled
  FROM public.shop_settings WHERE id = true;
$$;
REVOKE ALL ON FUNCTION public.get_public_shop_settings() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_shop_settings() TO anon, authenticated;

-- Guest order tracking: order reference + phone
CREATE OR REPLACE FUNCTION public.track_order(_order_id uuid, _phone text)
RETURNS TABLE (
  id uuid,
  order_status text,
  order_date timestamptz,
  total_price numeric,
  product_list jsonb
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT o.id, o.order_status, o.order_date, o.total_price, o.product_list
  FROM public.orders o
  WHERE o.id = _order_id
    AND regexp_replace(o.phone, '[^0-9]', '', 'g') = regexp_replace(_phone, '[^0-9]', '', 'g');
$$;
REVOKE ALL ON FUNCTION public.track_order(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_order(uuid, text) TO anon, authenticated;