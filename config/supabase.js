import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

// Client for user operations
export const supabase = createClient(supabaseUrl, supabaseKey);

// Client for admin operations (with service role key)
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

export default supabase;
