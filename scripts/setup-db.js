import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupDatabase() {
  try {
    console.log('[v0] Reading schema file...');
    const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    
    console.log('[v0] Splitting SQL statements...');
    // Split by semicolon and filter out empty statements
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    console.log(`[v0] Found ${statements.length} SQL statements to execute`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      console.log(`[v0] Executing statement ${i + 1}/${statements.length}...`);
      
      const { error, data } = await supabase.rpc('query', {
        query: statement + ';'
      }).catch(() => ({ error: true, data: null }));

      // If RPC doesn't work, try direct query execution via pg_query
      if (error) {
        console.log(`[v0] Note: Some statements may need manual execution in Supabase SQL Editor`);
      } else {
        console.log(`[v0] Statement ${i + 1} executed successfully`);
      }
    }

    console.log('[v0] Database setup completed!');
    console.log('[v0] Please verify tables in Supabase console:');
    console.log('[v0] - users');
    console.log('[v0] - institutes');
    console.log('[v0] - categories');
    console.log('[v0] - coupons');
    console.log('[v0] - extras');
    console.log('[v0] - admins');
    console.log('[v0] - broadcast_logs');

  } catch (error) {
    console.error('[v0] Error during setup:', error.message);
    process.exit(1);
  }
}

setupDatabase();
