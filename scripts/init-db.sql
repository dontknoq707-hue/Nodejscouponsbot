-- Users table
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  telegram_id BIGINT UNIQUE NOT NULL,
  first_name VARCHAR(255),
  username VARCHAR(255),
  is_blocked BOOLEAN DEFAULT FALSE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Institutes table
CREATE TABLE IF NOT EXISTS institutes (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  emoji VARCHAR(10),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id BIGSERIAL PRIMARY KEY,
  institute_id BIGINT REFERENCES institutes(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  emoji VARCHAR(10),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Coupons table
CREATE TABLE IF NOT EXISTS coupons (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT REFERENCES categories(id) ON DELETE CASCADE,
  code VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  discount VARCHAR(100),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Extras table (for special offers)
CREATE TABLE IF NOT EXISTS extras (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Support config table
CREATE TABLE IF NOT EXISTS support_config (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin users table
CREATE TABLE IF NOT EXISTS admin_users (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Broadcast logs table
CREATE TABLE IF NOT EXISTS broadcast_logs (
  id BIGSERIAL PRIMARY KEY,
  admin_id BIGINT REFERENCES admin_users(id),
  message_text TEXT NOT NULL,
  total_users INTEGER,
  successful INTEGER DEFAULT 0,
  failed INTEGER DEFAULT 0,
  blocked INTEGER DEFAULT 0,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test series providers table (for test series section)
CREATE TABLE IF NOT EXISTS test_series_providers (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  emoji VARCHAR(10),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test series categories table
CREATE TABLE IF NOT EXISTS test_series_categories (
  id BIGSERIAL PRIMARY KEY,
  provider_id BIGINT REFERENCES test_series_providers(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  emoji VARCHAR(10),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test series coupons table
CREATE TABLE IF NOT EXISTS test_series_coupons (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT REFERENCES test_series_categories(id) ON DELETE CASCADE,
  code VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  discount VARCHAR(100),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Store providers table
CREATE TABLE IF NOT EXISTS store_providers (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  emoji VARCHAR(10),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Store categories table
CREATE TABLE IF NOT EXISTS store_categories (
  id BIGSERIAL PRIMARY KEY,
  provider_id BIGINT REFERENCES store_providers(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  emoji VARCHAR(10),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Store items table
CREATE TABLE IF NOT EXISTS store_items (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT REFERENCES store_categories(id) ON DELETE CASCADE,
  code VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  discount VARCHAR(100),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_telegram_id ON users(telegram_id);
CREATE INDEX IF NOT EXISTS idx_categories_institute_id ON categories(institute_id);
CREATE INDEX IF NOT EXISTS idx_coupons_category_id ON coupons(category_id);
CREATE INDEX IF NOT EXISTS idx_test_series_categories_provider_id ON test_series_categories(provider_id);
CREATE INDEX IF NOT EXISTS idx_test_series_coupons_category_id ON test_series_coupons(category_id);
CREATE INDEX IF NOT EXISTS idx_store_categories_provider_id ON store_categories(provider_id);
CREATE INDEX IF NOT EXISTS idx_store_items_category_id ON store_items(category_id);

-- Insert default data
INSERT INTO institutes (name, emoji, sort_order, is_active) VALUES
  ('Physics Wallah (PW)', '🔥', 1, TRUE),
  ('Unacademy', '📘', 2, TRUE),
  ('Motion', '🚀', 3, TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO test_series_providers (name, emoji, sort_order, is_active) VALUES
  ('Quizzr / Mathongo', '🧠', 1, TRUE),
  ('PW Test Series / Test Pass', '📊', 2, TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO store_providers (name, emoji, sort_order, is_active) VALUES
  ('Physics Wallah Store', '🛍', 1, TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO support_config (username) VALUES
  ('@support_pw')
ON CONFLICT DO NOTHING;
