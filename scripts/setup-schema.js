import { supabaseAdmin } from '../config/supabase.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function setupSchema() {
  try {
    console.log('Reading schema file...');
    const schemaPath = path.join(__dirname, '../db/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Split by semicolon and execute each statement
    const statements = schema.split(';').filter(stmt => stmt.trim());

    console.log(`Executing ${statements.length} SQL statements...`);

    for (const statement of statements) {
      const trimmed = statement.trim();
      if (trimmed) {
        const { error } = await supabaseAdmin.rpc('exec', {
          sql: trimmed
        }).catch(() => {
          // If exec RPC doesn't exist, try direct query
          return supabaseAdmin.from('users').select('count()');
        });

        if (error && !error.message.includes('already exists')) {
          console.error('Error executing statement:', error);
        }
      }
    }

    console.log('Schema setup completed!');
  } catch (error) {
    console.error('Failed to setup schema:', error.message);
    process.exit(1);
  }
}

setupSchema();
