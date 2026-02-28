# Supabase Setup Guide

## Step 1: Copy the SQL Schema

1. Open `db/schema.sql` in the project root
2. Copy the entire file content

## Step 2: Execute in Supabase

1. Go to your Supabase Dashboard: https://app.supabase.com
2. Select your project
3. Navigate to **SQL Editor** (left sidebar)
4. Click **New Query**
5. Paste the SQL schema
6. Click **Run** button (or press Ctrl+Enter)

Wait for the query to complete. You should see success confirmations.

## Step 3: Verify Tables Created

In Supabase Dashboard:
1. Go to **Table Editor** (left sidebar)
2. You should see these tables:
   - `users`
   - `institutes`
   - `categories`
   - `coupons`
   - `extras`
   - `admins`
   - `broadcast_logs`

## Step 4: Create Admin Account

After tables are created, create your first admin account:

### Option A: Using Supabase UI
1. Go to **Table Editor**
2. Click on `admins` table
3. Click **Insert row**
4. Fill in:
   - `username`: `admin` (or your desired username)
   - `password_hash`: (see below how to generate)

### Option B: Using SQL Editor
1. Go to **SQL Editor**
2. Create new query
3. Paste and run:

```sql
INSERT INTO admins (username, password_hash) VALUES
('admin', '$2a$10$YOUR_HASHED_PASSWORD_HERE');
```

### Generating Password Hash

You have two options:

**Option 1: Using Node.js (Recommended)**
```bash
node -e "require('bcryptjs').hash('admin123', 10).then(h => console.log('Paste this:', h))"
```

Replace `admin123` with your desired password. Copy the output and paste as the `password_hash` value.

**Option 2: Using Online Tool**
Visit: https://bcryptjs.github.io/
- Enter your password
- Rounds: 10
- Copy the hash result

## Step 5: Seed Sample Data (Optional)

To pre-populate institutes and categories, run this SQL in the SQL Editor:

```sql
-- Insert institutes
INSERT INTO institutes (name, emoji, sort_order, active) VALUES
('Physics Wallah', '🔥', 1, true),
('Unacademy', '📘', 2, true),
('Motion', '🚀', 3, true);

-- Insert categories for Physics Wallah (Institute ID 1)
INSERT INTO categories (institute_id, name, emoji, sort_order, active) VALUES
(1, 'IIT-JEE / NEET', '🧠', 1, true),
(1, 'UPSC', '🏛', 2, true),
(1, 'Govt. Exams', '🏫', 3, true),
(1, 'Engineering & Medical Exams', '⚙️', 4, true),
(1, 'College Entrance (UG-PG)', '🎓', 5, true),
(1, 'School Boards / Olympiad', '📘', 6, true),
(1, 'All Govt. Job Exams', '🏢', 7, true),
(1, 'CA / CS / Banking & Finance', '💼', 8, true),
(1, 'All Other Exams', '📚', 9, true);

-- Insert sample coupons for Physics Wallah - IIT-JEE / NEET (Category ID 1)
INSERT INTO coupons (category_id, code, description, discount, sort_order, active) VALUES
(1, 'PWJEE2025', 'JEE Main Batch', 'Up to 30% off', 1, true),
(1, 'PWNEET2025', 'NEET Batch', 'Up to 25% off', 2, true),
(1, 'PWCOMBINED', 'JEE + NEET Bundle', 'Up to 40% off', 3, true);

-- Insert extras/special offers
INSERT INTO extras (title, content, contact_username) VALUES
('Special Offer', 'A high discount is currently running on PW batch purchase (up to 40%).', 'pw_support');
```

After running this, your bot will have data to display!

## Step 6: Environment Variables

Make sure your `.env` file has:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Get these from:
1. Supabase Dashboard → Project Settings (⚙️ icon)
2. Under **API**, copy:
   - **Project URL** → SUPABASE_URL
   - **anon/public** key → SUPABASE_ANON_KEY

## Step 7: Test Connection

After setting up the database and environment variables, test the connection:

```bash
npm start
```

Check the console for connection messages. Visit http://localhost:3000/bot/health to verify the bot is running.

## Troubleshooting

### "Table does not exist"
- Ensure all SQL from schema.sql was executed successfully
- Check table names match exactly (case-sensitive)
- Refresh the page and check Table Editor again

### "Missing environment variables"
- Verify `.env` file has SUPABASE_URL and SUPABASE_ANON_KEY
- These should be exact values from Project Settings
- Don't use SERVICE_ROLE_KEY, use the anon/public key

### "Admin login fails"
- Verify admin row exists in `admins` table
- Double-check password hash is correct format (starts with $2a$10$)
- Try creating a new admin with a fresh hash

### "Cannot insert/update"
- Check if Supabase RLS policies are blocking writes
- By default, anon key should have write access
- If issues persist, check RLS policies in Table Editor

## Next Steps

Once database is set up:

1. Run `npm install` to install dependencies
2. Create a Telegram bot: https://t.me/BotFather
3. Set `TELEGRAM_BOT_TOKEN` in `.env`
4. Run `npm start`
5. Configure webhook (see README.md)
6. Access admin panel at http://localhost:3000

## Need Help?

- Check Supabase logs: Dashboard → Logs
- View SQL errors: SQL Editor shows errors after running
- Test queries: SQL Editor has built-in query testing
