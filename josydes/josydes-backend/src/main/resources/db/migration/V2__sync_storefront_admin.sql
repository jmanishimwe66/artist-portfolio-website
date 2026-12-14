-- ==========================================================
-- JOSYDES: align the backend with the admin and storefront apps
-- Adds storefront product fields, customer accounts, orders and
-- contact messages. Existing data is preserved.
-- ==========================================================

-- ---------- products ----------
ALTER TYPE product_size ADD VALUE IF NOT EXISTS 'xxl';

ALTER TABLE products ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS sizes JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE products ADD COLUMN IF NOT EXISTS note TEXT;
CREATE INDEX IF NOT EXISTS idx_products_active ON products (active);

-- ---------- wellness sessions ----------
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE;

-- ---------- bookings ----------
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS ref TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS mode TEXT NOT NULL DEFAULT 'online';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS note TEXT;

UPDATE bookings
SET ref = 'BK-' || upper(substr(replace(id::text, '-', ''), 1, 6))
WHERE ref IS NULL;

ALTER TABLE bookings ALTER COLUMN ref SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_bookings_ref ON bookings (ref);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status);

-- ---------- customer accounts ----------
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'customer',
    status TEXT NOT NULL DEFAULT 'active',
    avatar TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customers_status ON customers (status);

-- ---------- orders ----------
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ref TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT,
    customer_address TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal BIGINT NOT NULL DEFAULT 0,
    shipping BIGINT NOT NULL DEFAULT 0,
    total BIGINT NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'RWF',
    status TEXT NOT NULL DEFAULT 'pending',
    payment TEXT NOT NULL DEFAULT 'unpaid',
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders (lower(customer_email));

-- ---------- contact messages ----------
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    topic TEXT,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_status ON messages (status);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages (created_at);

-- ---------- seed products ----------
INSERT INTO products (product_name, price, description, size, category, image_url, stock_qty, active, sizes, note)
SELECT v.product_name, v.price::jsonb, v.note, NULL::product_size, v.category::product_category,
       v.image_url, v.stock_qty, TRUE, v.sizes::jsonb, v.note
FROM (VALUES
  ('Wave Print Wrap Dress', '{"rwf":156000,"usd":120.00}', 'fashion', '/seed/wave-wrap-dress.png', 'Puff sleeves, wrap neckline, full skirt', '["XS","S","M","L","XL"]', 6),
  ('Emerald Bloom Gown', '{"rwf":416000,"usd":320.00}', 'fashion', '/seed/emerald-bloom-gown.jpg', 'Sunflower print mermaid gown with a sculpted ruffle shoulder', '["XS","S","M","L","XL"]', 3),
  ('Black and Gold Ruffle Gown', '{"rwf":377000,"usd":290.00}', 'fashion', '/seed/black-gold-ruffle-gown.jpg', 'One-shoulder gown with an asymmetric ruffled hem', '["XS","S","M","L","XL"]', 4),
  ('Amber Flame Gown', '{"rwf":442000,"usd":340.00}', 'fashion', '/seed/amber-flame-gown.jpg', 'Beaded bodice with a sweeping orange sash', '["XS","S","M","L","XL"]', 2),
  ('Crystal Bloom Cape Gown', '{"rwf":494000,"usd":380.00}', 'fashion', '/seed/crystal-bloom-gown.jpg', 'White gown with a crystal petal shoulder and cape sleeves', '["XS","S","M","L","XL"]', 2),
  ('Silver Sculpted Mini Dress', '{"rwf":273000,"usd":210.00}', 'fashion', '/seed/silver-sculpted-dress.jpg', 'Textured silver fabric with a folded, bow-like bodice', '["XS","S","M","L","XL"]', 3),
  ('Burgundy Matching Set', '{"rwf":468000,"usd":360.00}', 'fashion', '/seed/burgundy-matching-set.jpg', 'Gold-embroidered gown and matching suit, sold as a pair', '["XS","S","M","L","XL"]', 2),
  ('Navy Mandarin Collar Suit', '{"rwf":325000,"usd":250.00}', 'fashion', '/seed/navy-mandarin-suit.jpg', 'Two-piece suit with a stand collar and toggle fastenings', '["S","M","L","XL","XXL"]', 5),
  ('Olive Asymmetric Jacket', '{"rwf":234000,"usd":180.00}', 'fashion', '/seed/olive-asymmetric-jacket.jpg', 'Stand collar with an off-centre button closure', '["S","M","L","XL","XXL"]', 4),
  ('Ivory Three-Piece Tuxedo', '{"rwf":546000,"usd":420.00}', 'fashion', '/seed/ivory-tuxedo.jpg', 'Black jacket with an ivory waistcoat and trousers', '["S","M","L","XL","XXL"]', 2),
  ('Vanilla Cream', '{"rwf":31200,"usd":24.00}', 'candles', '/seed/vanilla-cream.jpg', 'Soft vanilla, warm cream, a touch of musk', '[]', 18),
  ('Lavender Calm', '{"rwf":31200,"usd":24.00}', 'candles', '/seed/lavender-calm.jpg', 'Lavender, chamomile, white tea', '[]', 14),
  ('Lavender Dream', '{"rwf":36400,"usd":28.00}', 'candles', '/seed/lavender-dream.jpg', 'Layered lavender wax with soft vanilla', '[]', 9),
  ('Cherry Blossom', '{"rwf":33800,"usd":26.00}', 'candles', '/seed/cherry-blossom.jpg', 'Cherry blossom, peony, a hint of musk', '[]', 12),
  ('Chocolate Mousse', '{"rwf":36400,"usd":28.00}', 'candles', '/seed/chocolate-mousse.jpg', 'Dark chocolate, cocoa, creamy vanilla', '[]', 7),
  ('Seashell Amber', '{"rwf":39000,"usd":30.00}', 'candles', '/seed/seashell-amber.jpg', 'Warm amber and sea salt in a shell holder', '[]', 2)
) AS v(product_name, price, category, image_url, note, sizes, stock_qty)
WHERE NOT EXISTS (SELECT 1 FROM products);

-- ---------- seed sessions ----------
INSERT INTO sessions (session_type, price, duration_min, description, active)
SELECT v.session_type, v.price::jsonb, v.duration_min, v.description, TRUE
FROM (VALUES
  ('Intro conversation', '{"rwf":0,"usd":0.00}', 20, 'A short, free call to talk about what you need and whether we are a good fit.'),
  ('Mindful reset', '{"rwf":52000,"usd":40.00}', 50, 'One-to-one support for everyday stress, with breathing and grounding practices you can keep using.'),
  ('Creative expression session', '{"rwf":65000,"usd":50.00}', 60, 'Use journaling, drawing or movement to make sense of how you feel. No skill needed.'),
  ('Stress and burnout support', '{"rwf":71500,"usd":55.00}', 60, 'Space to unpack overload, set boundaries and plan realistic next steps.')
) AS v(session_type, price, duration_min, description)
WHERE NOT EXISTS (SELECT 1 FROM sessions);

-- ---------- seed appointment slots ----------
INSERT INTO slots (begin_time, end_time)
SELECT ((current_date + d) + t) AT TIME ZONE 'Africa/Kigali',
       ((current_date + d) + t + interval '90 minutes') AT TIME ZONE 'Africa/Kigali'
FROM generate_series(1, 10) AS d,
     (VALUES (time '09:00'), (time '10:30'), (time '12:00'),
             (time '14:00'), (time '15:30'), (time '17:00')) AS x(t)
WHERE NOT EXISTS (SELECT 1 FROM slots);