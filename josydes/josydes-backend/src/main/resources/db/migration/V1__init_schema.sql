CREATE TYPE product_size AS ENUM ('xs', 's', 'm', 'l', 'xl');
CREATE TYPE product_category AS ENUM ('fashion', 'candles');

CREATE TABLE admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_name TEXT NOT NULL,
    price JSONB NOT NULL,
    description TEXT,
    size product_size,
    category product_category NOT NULL,
    image_url TEXT,
    stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    CONSTRAINT chk_products_price_keys CHECK (
        jsonb_typeof(price) = 'object'
        AND price ? 'rwf'
        AND price ? 'usd'
        AND jsonb_typeof(price -> 'rwf') = 'number'
        AND jsonb_typeof(price -> 'usd') = 'number'
    )
);

CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_type TEXT NOT NULL,
    price JSONB NOT NULL,
    duration_min INTEGER NOT NULL CHECK (duration_min > 0),
    description TEXT,
    CONSTRAINT chk_sessions_price_keys CHECK (
        jsonb_typeof(price) = 'object'
        AND price ? 'rwf'
        AND price ? 'usd'
        AND jsonb_typeof(price -> 'rwf') = 'number'
        AND jsonb_typeof(price -> 'usd') = 'number'
    )
);

CREATE TABLE slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    begin_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_slot_window CHECK (end_time > begin_time)
);

CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    phone TEXT,
    details TEXT,
    slot_id UUID NOT NULL REFERENCES slots(id),
    session_id UUID NOT NULL REFERENCES sessions(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_bookings_slot UNIQUE (slot_id)
);

CREATE INDEX idx_products_category_size ON products (category, size);
CREATE INDEX idx_slots_time_window ON slots (begin_time, end_time);
CREATE INDEX idx_bookings_session_id ON bookings (session_id);
