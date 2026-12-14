-- ==========================================================
-- JOSYDES: owner contact channels for orders and bookings,
-- and administrator profile settings.
-- Existing rows are preserved. Every new column has a safe
-- default so old records keep working.
-- ==========================================================

-- ---------- admin profile ----------
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS avatar TEXT;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS notification_email TEXT;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS notify_email_enabled BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

UPDATE admin_users SET name = 'Administrator' WHERE name IS NULL OR btrim(name) = '';
ALTER TABLE admin_users ALTER COLUMN name SET NOT NULL;

-- ---------- orders: chosen communication channel and its status ----------
ALTER TABLE orders ADD COLUMN IF NOT EXISTS contact_method TEXT NOT NULL DEFAULT 'email';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS email_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS whatsapp_status TEXT NOT NULL DEFAULT 'not_requested';

ALTER TABLE orders DROP CONSTRAINT IF EXISTS chk_orders_contact_method;
ALTER TABLE orders ADD CONSTRAINT chk_orders_contact_method
    CHECK (contact_method IN ('email', 'whatsapp', 'both'));

-- ---------- bookings: same channels ----------
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS contact_method TEXT NOT NULL DEFAULT 'email';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS email_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS whatsapp_status TEXT NOT NULL DEFAULT 'not_requested';

ALTER TABLE bookings DROP CONSTRAINT IF EXISTS chk_bookings_contact_method;
ALTER TABLE bookings ADD CONSTRAINT chk_bookings_contact_method
    CHECK (contact_method IN ('email', 'whatsapp', 'both'));

CREATE INDEX IF NOT EXISTS idx_orders_contact_method ON orders (contact_method);
CREATE INDEX IF NOT EXISTS idx_bookings_contact_method ON bookings (contact_method);
