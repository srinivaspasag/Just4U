-- ============================================================
-- Just4U — New Supabase Database Setup
-- Run this in your Supabase SQL Editor (supabase.com/dashboard)
-- This creates the schema + seeds sample fashion products
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===========================
-- CORE TABLES
-- ===========================

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) UNIQUE,
  role VARCHAR(50) DEFAULT 'customer',
  location TEXT,
  profilePhoto TEXT,
  size VARCHAR(10),
  skin_tone VARCHAR(50),
  body_width VARCHAR(50),
  coin_balance INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS colors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  hex_code VARCHAR(7),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sizes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  slug VARCHAR(255) UNIQUE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  image_urls TEXT[] DEFAULT '{}',
  video_urls TEXT[] DEFAULT '{}',
  base_price DECIMAL(10,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  featured_type VARCHAR(50),
  like_count INTEGER DEFAULT 0,
  return_policy TEXT,
  vendor_name VARCHAR(255),
  alias_vendor VARCHAR(255),
  tags TEXT[],
  meta_title VARCHAR(255),
  meta_description TEXT,
  stock_quantity INTEGER DEFAULT 0,
  weight DECIMAL(8,2),
  dimensions JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  color_id UUID REFERENCES colors(id) ON DELETE SET NULL,
  size_id UUID REFERENCES sizes(id) ON DELETE SET NULL,
  sku VARCHAR(255) UNIQUE,
  barcode VARCHAR(255),
  price DECIMAL(10,2) NOT NULL,
  mrp_price DECIMAL(10,2),
  rsp_price DECIMAL(10,2),
  cost_price DECIMAL(10,2),
  discount_percentage INTEGER DEFAULT 0,
  quantity INTEGER DEFAULT 0,
  weight DECIMAL(8,2),
  image_urls TEXT[] DEFAULT '{}',
  video_urls TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id, color_id, size_id)
);

CREATE TABLE IF NOT EXISTS product_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE TABLE IF NOT EXISTS product_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewer_name VARCHAR(255) NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_verified BOOLEAN DEFAULT false,
  profile_image_url TEXT,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_private BOOLEAN DEFAULT true,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS collection_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(collection_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  payment_status VARCHAR(20) DEFAULT 'pending',
  payment_method VARCHAR(50),
  payment_id VARCHAR(255),
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  shipping_amount DECIMAL(10,2) DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  shipping_address JSONB,
  billing_address JSONB,
  tracking_number VARCHAR(255),
  shipped_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  product_name VARCHAR(255) NOT NULL,
  product_sku VARCHAR(100),
  product_image TEXT,
  variant_name VARCHAR(255),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS face_swap_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_image_url TEXT NOT NULL,
  product_image_url TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  result_image_url TEXT,
  error_message TEXT,
  processing_time INTEGER,
  api_task_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_face_swap_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  result_images TEXT[] NOT NULL,
  is_favorite BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- ===========================
-- INDEXES
-- ===========================
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_featured_type ON products(featured_type);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at);
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_price ON product_variants(price);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- ===========================
-- RLS POLICIES
-- ===========================

-- Public read access for products and categories (no auth required)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE sizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active products" ON products FOR SELECT USING (true);
CREATE POLICY "Anyone can view categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Anyone can view colors" ON colors FOR SELECT USING (true);
CREATE POLICY "Anyone can view sizes" ON sizes FOR SELECT USING (true);
CREATE POLICY "Anyone can view product variants" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Anyone can view reviews" ON product_reviews FOR SELECT USING (true);

-- User-specific tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Allow user creation" ON users FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can manage own likes" ON product_likes FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own collections" ON collections FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage collection products" ON collection_products FOR ALL USING (
  EXISTS (SELECT 1 FROM collections WHERE collections.id = collection_products.collection_id AND collections.user_id = auth.uid())
);
CREATE POLICY "Users can view own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own order items" ON order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);

-- ===========================
-- FUNCTIONS & TRIGGERS
-- ===========================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION update_product_like_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE products SET like_count = like_count + 1 WHERE id = NEW.product_id; RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE products SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.product_id; RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_product_like_count_trigger
  AFTER INSERT OR DELETE ON product_likes FOR EACH ROW EXECUTE FUNCTION update_product_like_count();

DROP SEQUENCE IF EXISTS order_number_seq;
CREATE SEQUENCE order_number_seq START 1;

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number := 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('order_number_seq')::text, 3, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_order_number_trigger BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- ===========================
-- SEED DATA: Categories
-- ===========================
INSERT INTO categories (id, name, slug, description, sort_order) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Sarees', 'sarees', 'Traditional Indian sarees', 1),
  ('550e8400-e29b-41d4-a716-446655440002', 'Lehengas', 'lehengas', 'Designer lehenga cholis', 2),
  ('550e8400-e29b-41d4-a716-446655440003', 'Kurtis', 'kurtis', 'Stylish kurtis and tunics', 3),
  ('550e8400-e29b-41d4-a716-446655440004', 'Tops', 'tops', 'Fashionable tops and blouses', 4),
  ('550e8400-e29b-41d4-a716-446655440005', 'Bottom Wear', 'bottom-wear', 'Pants, palazzos, and bottoms', 5),
  ('550e8400-e29b-41d4-a716-446655440006', 'Churidhar Sets', 'churidhar-sets', 'Elegant churidhar sets', 6),
  ('550e8400-e29b-41d4-a716-446655440007', 'Dupatta', 'dupatta', 'Beautiful dupattas and scarves', 7),
  ('550e8400-e29b-41d4-a716-446655440008', 'Jewellery', 'jewellery', 'Fashion jewellery and accessories', 8),
  ('550e8400-e29b-41d4-a716-446655440009', 'Menswear', 'menswear', 'Men''s ethnic and casual wear', 9),
  ('550e8400-e29b-41d4-a716-446655440010', 'Kids Wear', 'kids-wear', 'Kids ethnic and western wear', 10)
ON CONFLICT (slug) DO NOTHING;

-- Seed sizes
INSERT INTO sizes (id, name, sort_order) VALUES
  ('550e8400-e29b-41d4-a716-446655441001', 'XS', 1),
  ('550e8400-e29b-41d4-a716-446655441002', 'S', 2),
  ('550e8400-e29b-41d4-a716-446655441003', 'M', 3),
  ('550e8400-e29b-41d4-a716-446655441004', 'L', 4),
  ('550e8400-e29b-41d4-a716-446655441005', 'XL', 5),
  ('550e8400-e29b-41d4-a716-446655441006', 'XXL', 6),
  ('550e8400-e29b-41d4-a716-446655441007', 'Free Size', 7)
ON CONFLICT DO NOTHING;

-- Seed colors
INSERT INTO colors (id, name, hex_code) VALUES
  ('550e8400-e29b-41d4-a716-446655442001', 'Red', '#FF0000'),
  ('550e8400-e29b-41d4-a716-446655442002', 'Blue', '#0000FF'),
  ('550e8400-e29b-41d4-a716-446655442003', 'Green', '#008000'),
  ('550e8400-e29b-41d4-a716-446655442004', 'Black', '#000000'),
  ('550e8400-e29b-41d4-a716-446655442005', 'White', '#FFFFFF'),
  ('550e8400-e29b-41d4-a716-446655442006', 'Pink', '#FFC0CB'),
  ('550e8400-e29b-41d4-a716-446655442007', 'Yellow', '#FFFF00'),
  ('550e8400-e29b-41d4-a716-446655442008', 'Purple', '#800080'),
  ('550e8400-e29b-41d4-a716-446655442009', 'Orange', '#FFA500'),
  ('550e8400-e29b-41d4-a716-446655442010', 'Maroon', '#800000'),
  ('550e8400-e29b-41d4-a716-446655442011', 'Gold', '#FFD700'),
  ('550e8400-e29b-41d4-a716-446655442012', 'Beige', '#F5F5DC')
ON CONFLICT DO NOTHING;

-- ===========================
-- SEED DATA: 20 Sample Products with Unsplash images
-- ===========================

-- Sarees
INSERT INTO products (name, slug, description, category_id, image_urls, base_price, is_active, featured_type, stock_quantity, vendor_name, return_policy, tags) VALUES
('Banarasi Silk Saree - Royal Gold', 'banarasi-silk-saree-royal-gold', 'Handwoven Banarasi silk saree with intricate zari work. Perfect for weddings and festive occasions.', '550e8400-e29b-41d4-a716-446655440001', ARRAY['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=800&fit=crop', 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&h=800&fit=crop'], 2499, true, 'featured', 25, 'Heritage Weaves', '7-day easy return', ARRAY['saree', 'silk', 'wedding', 'banarasi']),
('Kanchipuram Pattu Saree - Temple Border', 'kanchipuram-pattu-saree-temple', 'Pure Kanchipuram silk with traditional temple border design. Rich pallu with peacock motifs.', '550e8400-e29b-41d4-a716-446655440001', ARRAY['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop', 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&h=800&fit=crop'], 3999, true, 'trending', 15, 'Silk House', '7-day easy return', ARRAY['saree', 'pattu', 'kanchipuram', 'wedding']),
('Cotton Handloom Saree - Daily Wear', 'cotton-handloom-saree-daily', 'Soft cotton handloom saree, perfect for daily wear. Breathable and comfortable all day.', '550e8400-e29b-41d4-a716-446655440001', ARRAY['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop'], 799, true, 'new', 50, 'Loom Craft', '7-day easy return', ARRAY['saree', 'cotton', 'daily', 'handloom']),

-- Lehengas
('Bridal Lehenga - Crimson Dreams', 'bridal-lehenga-crimson-dreams', 'Heavy embroidered bridal lehenga with velvet blouse. Sequin and stone work throughout.', '550e8400-e29b-41d4-a716-446655440002', ARRAY['https://images.unsplash.com/photo-1594463750939-ebb28c3f7f75?w=600&h=800&fit=crop', 'https://images.unsplash.com/photo-1583391733975-e24c8e28e29e?w=600&h=800&fit=crop'], 8999, true, 'featured', 10, 'Bridal Couture', '7-day easy return', ARRAY['lehenga', 'bridal', 'wedding', 'embroidered']),
('Party Wear Lehenga - Midnight Blue', 'party-lehenga-midnight-blue', 'Georgette lehenga with mirror work. Perfect for sangeet and reception.', '550e8400-e29b-41d4-a716-446655440002', ARRAY['https://images.unsplash.com/photo-1585487000160-6ebcfceb0d44?w=600&h=800&fit=crop'], 4499, true, 'trending', 20, 'Festive Fashions', '7-day easy return', ARRAY['lehenga', 'party', 'georgette', 'mirror-work']),

-- Kurtis
('Anarkali Kurti - Emerald Garden', 'anarkali-kurti-emerald', 'Floor-length Anarkali kurti with floral print. Soft rayon fabric with gotta patti border.', '550e8400-e29b-41d4-a716-446655440003', ARRAY['https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&h=800&fit=crop'], 1299, true, 'featured', 40, 'Ethnic Vogue', '7-day easy return', ARRAY['kurti', 'anarkali', 'ethnic', 'floral']),
('Straight Cut Kurti - Office Chic', 'straight-kurti-office-chic', 'Cotton blend straight cut kurti with mandarin collar. Smart office wear with block print.', '550e8400-e29b-41d4-a716-446655440003', ARRAY['https://images.unsplash.com/photo-1583391733975-e24c8e28e29e?w=600&h=800&fit=crop'], 699, true, 'new', 60, 'Daily Drapes', '7-day easy return', ARRAY['kurti', 'office', 'cotton', 'formal']),
('Block Print Kurti - Jaipur Blue', 'block-print-kurti-jaipur', 'Hand block printed cotton kurti from Jaipur. Traditional ajrakh motifs in indigo blue.', '550e8400-e29b-41d4-a716-446655440003', ARRAY['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=800&fit=crop'], 549, true, 'trending', 45, 'Rajasthani Prints', '7-day easy return', ARRAY['kurti', 'block-print', 'jaipur', 'cotton']),

-- Tops
('Embroidered Western Top - Boho Vibes', 'embroidered-top-boho', 'White cotton top with colorful thread embroidery. Relaxed fit, perfect for casual outings.', '550e8400-e29b-41d4-a716-446655440004', ARRAY['https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=600&h=800&fit=crop'], 499, true, 'trending', 55, 'Boho Street', '7-day easy return', ARRAY['top', 'western', 'embroidered', 'boho']),
('Crop Top - Summer Stripes', 'crop-top-summer-stripes', 'Striped cotton crop top with puff sleeves. Light and breezy summer essential.', '550e8400-e29b-41d4-a716-446655440004', ARRAY['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=800&fit=crop'], 399, true, 'new', 70, 'Street Style Co', '7-day easy return', ARRAY['top', 'crop', 'western', 'summer']),

-- Churidhar Sets
('Cotton Churidhar Set - Rose Garden', 'cotton-churidhar-rose', 'Printed cotton churidhar set with matching dupatta. Comfortable all-day wear with floral motifs.', '550e8400-e29b-41d4-a716-446655440006', ARRAY['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop'], 899, true, 'featured', 35, 'Ethnic Vogue', '7-day easy return', ARRAY['churidhar', 'cotton', 'printed', 'set']),
('Silk Churidhar Set - Wedding Guest', 'silk-churidhar-wedding', 'Art silk churidhar with heavy dupatta. Ideal for wedding functions and festive events.', '550e8400-e29b-41d4-a716-446655440006', ARRAY['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop'], 1599, true, 'trending', 25, 'Festive Fashions', '7-day easy return', ARRAY['churidhar', 'silk', 'wedding', 'festive']),

-- Jewellery
('Kundan Necklace Set - Royal Heritage', 'kundan-necklace-royal', 'Traditional kundan necklace with matching earrings. Gold-plated with meenakari work.', '550e8400-e29b-41d4-a716-446655440008', ARRAY['https://images.unsplash.com/photo-1515562141589-67f0d999b7f6?w=600&h=800&fit=crop'], 1299, true, 'featured', 30, 'Heritage Jewels', '7-day easy return', ARRAY['jewellery', 'kundan', 'necklace', 'gold']),
('Jhumka Earrings - Temple Gold', 'jhumka-earrings-temple', 'Oversized traditional jhumka earrings with pearl drops. Perfect statement piece for ethnic wear.', '550e8400-e29b-41d4-a716-446655440008', ARRAY['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&h=800&fit=crop'], 599, true, 'trending', 50, 'Ornate Arts', '7-day easy return', ARRAY['jewellery', 'jhumka', 'earrings', 'traditional']),

-- Menswear
('Silk Sherwani - Ivory Prince', 'silk-sherwani-ivory', 'Premium silk sherwani with intricate threadwork. Includes matching churidhar and stole.', '550e8400-e29b-41d4-a716-446655440009', ARRAY['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&fit=crop'], 5999, true, 'featured', 12, 'Royal Grooms', '7-day easy return', ARRAY['menswear', 'sherwani', 'wedding', 'silk']),
('Nehru Jacket - Classic Navy', 'nehru-jacket-classic-navy', 'Jacquard Nehru jacket with mandarin collar. Versatile piece for weddings and formal events.', '550e8400-e29b-41d4-a716-446655440009', ARRAY['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop'], 1999, true, 'trending', 30, 'Classic Men', '7-day easy return', ARRAY['menswear', 'jacket', 'nehru', 'formal']),
('Kurta Pajama - Festive White', 'kurta-pajama-festive-white', 'Pure cotton kurta with matching pajama. Chikankari embroidery from Lucknow.', '550e8400-e29b-41d4-a716-446655440009', ARRAY['https://images.unsplash.com/photo-1583391733975-e24c8e28e29e?w=600&h=800&fit=crop'], 1499, true, 'new', 35, 'Lucknowi Craft', '7-day easy return', ARRAY['menswear', 'kurta', 'cotton', 'chikankari']),

-- Kids Wear
('Girls Lehenga - Little Princess', 'girls-lehenga-princess', 'Embroidered lehenga choli for girls ages 4-12. Comes with matching dupatta. Perfect for festivals.', '550e8400-e29b-41d4-a716-446655440010', ARRAY['https://images.unsplash.com/photo-1585487000160-6ebcfceb0d44?w=600&h=800&fit=crop'], 1299, true, 'featured', 25, 'Little Stars', '7-day easy return', ARRAY['kids', 'lehenga', 'girls', 'festive']),
('Boys Sherwani Set - Mini Maharaja', 'boys-sherwani-mini-maharaja', 'Brocade sherwani set for boys ages 3-10. Includes sherwani, pajama, and dupatta.', '550e8400-e29b-41d4-a716-446655440010', ARRAY['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&fit=crop'], 1599, true, 'trending', 20, 'Little Stars', '7-day easy return', ARRAY['kids', 'sherwani', 'boys', 'ethnic']),
('Toddler Ethnic Set - Tiny Traditions', 'toddler-ethnic-tiny', 'Soft cotton ethnic set for toddlers 1-3 years. Gentle on baby skin, easy to wear.', '550e8400-e29b-41d4-a716-446655440010', ARRAY['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop'], 499, true, 'new', 40, 'Baby Ethnic', '7-day easy return', ARRAY['kids', 'toddler', 'ethnic', 'cotton']);

-- ===========================
-- SEED: Product Variants (with pricing)
-- ===========================

-- Add variants for each product (Free Size for sarees, sized for others)
DO $$
DECLARE
  prod RECORD;
  free_size_id UUID := '550e8400-e29b-41d4-a716-446655441007';
  size_s UUID := '550e8400-e29b-41d4-a716-446655441002';
  size_m UUID := '550e8400-e29b-41d4-a716-446655441003';
  size_l UUID := '550e8400-e29b-41d4-a716-446655441004';
  size_xl UUID := '550e8400-e29b-41d4-a716-446655441005';
  discount INT;
  mrp DECIMAL;
BEGIN
  FOR prod IN SELECT id, base_price, slug, stock_quantity FROM products LOOP
    discount := 20 + floor(random() * 40)::int;  -- 20-60% discount
    mrp := prod.base_price / (1.0 - discount / 100.0);

    IF prod.slug LIKE '%saree%' OR prod.slug LIKE '%dupatta%' THEN
      INSERT INTO product_variants (product_id, size_id, sku, price, mrp_price, discount_percentage, quantity)
      VALUES (prod.id, free_size_id, 'SKU-' || left(prod.id::text, 8) || '-FS', prod.base_price, round(mrp, 0), discount, prod.stock_quantity)
      ON CONFLICT DO NOTHING;
    ELSE
      INSERT INTO product_variants (product_id, size_id, sku, price, mrp_price, discount_percentage, quantity)
      VALUES
        (prod.id, size_s, 'SKU-' || left(prod.id::text, 8) || '-S', prod.base_price, round(mrp, 0), discount, prod.stock_quantity),
        (prod.id, size_m, 'SKU-' || left(prod.id::text, 8) || '-M', prod.base_price, round(mrp, 0), discount, prod.stock_quantity),
        (prod.id, size_l, 'SKU-' || left(prod.id::text, 8) || '-L', prod.base_price, round(mrp, 0), discount, prod.stock_quantity),
        (prod.id, size_xl, 'SKU-' || left(prod.id::text, 8) || '-XL', prod.base_price, round(mrp, 0), discount, prod.stock_quantity)
      ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;
END $$;

SELECT 'Database setup complete! ' || count(*) || ' products created.' as status FROM products;
