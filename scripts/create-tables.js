import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTables() {
  try {
    console.log('[v0] Setting up Supabase tables...');

    // Create users table
    console.log('[v0] Creating users table...');
    const { error: usersError } = await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS users (
          id BIGSERIAL PRIMARY KEY,
          telegram_id BIGINT UNIQUE NOT NULL,
          first_name TEXT,
          username TEXT,
          is_bot BOOLEAN DEFAULT false,
          join_date TIMESTAMP DEFAULT NOW(),
          active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_users_telegram_id ON users(telegram_id);
      `
    }).catch(e => ({ error: e }));

    if (usersError) {
      console.log('[v0] Users table creation info:', usersError.message || 'Likely already exists');
    } else {
      console.log('[v0] Users table created');
    }

    // Create institutes table
    console.log('[v0] Creating institutes table...');
    const { error: institutesError } = await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS institutes (
          id BIGSERIAL PRIMARY KEY,
          name TEXT NOT NULL UNIQUE,
          emoji TEXT,
          sort_order INTEGER DEFAULT 0,
          active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );
      `
    }).catch(e => ({ error: e }));

    if (institutesError) {
      console.log('[v0] Institutes table creation info:', institutesError.message || 'Likely already exists');
    } else {
      console.log('[v0] Institutes table created');
    }

    // Create categories table
    console.log('[v0] Creating categories table...');
    const { error: categoriesError } = await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS categories (
          id BIGSERIAL PRIMARY KEY,
          institute_id BIGINT NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          emoji TEXT,
          sort_order INTEGER DEFAULT 0,
          active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_categories_institute_id ON categories(institute_id);
      `
    }).catch(e => ({ error: e }));

    if (categoriesError) {
      console.log('[v0] Categories table creation info:', categoriesError.message || 'Likely already exists');
    } else {
      console.log('[v0] Categories table created');
    }

    // Create coupons table
    console.log('[v0] Creating coupons table...');
    const { error: couponsError } = await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS coupons (
          id BIGSERIAL PRIMARY KEY,
          category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
          code TEXT NOT NULL UNIQUE,
          description TEXT,
          discount TEXT,
          active BOOLEAN DEFAULT true,
          sort_order INTEGER DEFAULT 0,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_coupons_category_id ON coupons(category_id);
      `
    }).catch(e => ({ error: e }));

    if (couponsError) {
      console.log('[v0] Coupons table creation info:', couponsError.message || 'Likely already exists');
    } else {
      console.log('[v0] Coupons table created');
    }

    // Create extras table
    console.log('[v0] Creating extras table...');
    const { error: extrasError } = await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS extras (
          id BIGSERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          contact_username TEXT,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );
      `
    }).catch(e => ({ error: e }));

    if (extrasError) {
      console.log('[v0] Extras table creation info:', extrasError.message || 'Likely already exists');
    } else {
      console.log('[v0] Extras table created');
    }

    // Create admins table
    console.log('[v0] Creating admins table...');
    const { error: adminsError } = await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS admins (
          id BIGSERIAL PRIMARY KEY,
          username TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          telegram_id BIGINT,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );
      `
    }).catch(e => ({ error: e }));

    if (adminsError) {
      console.log('[v0] Admins table creation info:', adminsError.message || 'Likely already exists');
    } else {
      console.log('[v0] Admins table created');
    }

    // Create broadcast_logs table
    console.log('[v0] Creating broadcast_logs table...');
    const { error: logsError } = await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS broadcast_logs (
          id BIGSERIAL PRIMARY KEY,
          admin_id BIGINT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
          message TEXT NOT NULL,
          total_users INTEGER DEFAULT 0,
          sent_count INTEGER DEFAULT 0,
          failed_count INTEGER DEFAULT 0,
          blocked_count INTEGER DEFAULT 0,
          status TEXT DEFAULT 'pending',
          created_at TIMESTAMP DEFAULT NOW(),
          completed_at TIMESTAMP
        );
        CREATE INDEX IF NOT EXISTS idx_broadcast_logs_admin_id ON broadcast_logs(admin_id);
      `
    }).catch(e => ({ error: e }));

    if (logsError) {
      console.log('[v0] Broadcast logs table creation info:', logsError.message || 'Likely already exists');
    } else {
      console.log('[v0] Broadcast logs table created');
    }

    console.log('[v0] ✓ Database setup completed');
    console.log('[v0] Note: Please manually create tables in Supabase SQL Editor if they do not exist');
    console.log('[v0] Use the SQL from: db/schema.sql');

  } catch (error) {
    console.error('[v0] Error:', error.message);
    process.exit(1);
  }
}

createTables();
