# PW Coupons Bot - Telegram Bot + Admin Panel

A production-ready Node.js Telegram bot with web-based admin panel for managing coupons and broadcasting messages.

## Features

- **Webhook-based Bot**: Stateless, scalable architecture
- **3-Level Navigation**: Institutes → Categories → Coupons
- **Dynamic Content**: All menus managed from admin panel
- **Admin Panel**: React-based UI for content management
- **User Management**: Track active users and engage with them
- **Broadcast System**: Send messages to all users with rate limiting
- **Supabase Integration**: PostgreSQL-backed data storage
- **Authentication**: JWT-based admin authentication with secure password hashing

## Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: Supabase (PostgreSQL)
- **Bot**: node-telegram-bot-api
- **Admin Frontend**: React (served as static SPA)
- **Authentication**: JWT + bcryptjs

## Setup Instructions

### 1. Prerequisites

- Node.js 16+ installed
- Telegram Bot Token (from @BotFather)
- Supabase project created
- Git repository connected

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
# Telegram
TELEGRAM_BOT_TOKEN=your_bot_token_here

# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# Admin
JWT_SECRET=your_jwt_secret_key_change_in_production

# Environment
NODE_ENV=production
PORT=3000
```

### 3. Database Setup

The schema.sql file contains all necessary table definitions. You need to manually execute the SQL in Supabase:

1. Go to Supabase Dashboard → SQL Editor
2. Click "New Query"
3. Copy the entire content from `db/schema.sql`
4. Paste and click "Run"

This will create:
- `users` - Bot user tracking
- `institutes` - Educational institutes (PW, Unacademy, Motion, etc.)
- `categories` - Exam categories per institute
- `coupons` - Coupon codes with discounts
- `extras` - Special offers and support info
- `admins` - Admin accounts
- `broadcast_logs` - Broadcast history

### 4. Install Dependencies

```bash
npm install
```

### 5. Create Admin Account

Before running the server, insert an admin account into the `admins` table:

In Supabase SQL Editor:

```sql
INSERT INTO admins (username, password_hash) VALUES
('admin', '$2a$10$SALT_AND_HASHED_PASSWORD_HERE');
```

To generate a password hash, run:

```bash
node -e "require('bcryptjs').hash('admin123', 10).then(h => console.log(h))"
```

Replace `admin123` with your desired password and insert the hash.

### 6. Start Server

```bash
npm start
```

Server runs on `http://localhost:3000`

- **Admin Panel**: http://localhost:3000
- **Bot Webhook**: POST http://localhost:3000/bot/webhook
- **API**: http://localhost:3000/admin/*

### 7. Configure Telegram Webhook

Run this command once to set up the webhook:

```bash
curl -X POST "https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook?url=YOUR_SERVER_URL/bot/webhook"
```

Replace:
- `YOUR_BOT_TOKEN` with your Telegram bot token
- `YOUR_SERVER_URL` with your server's public URL (e.g., https://yourdomain.com)

## Project Structure

```
├── server.js                 # Main Express server
├── bot/
│   ├── index.js             # Bot webhook handler
│   ├── messages/
│   │   └── formatter.js     # Message formatting (HTML)
│   ├── keyboards/
│   │   └── index.js         # Keyboard builders
│   └── handlers/
│       ├── messageHandler.js    # Text message logic
│       └── callbackHandler.js   # Button click logic
├── admin/
│   ├── public/
│   │   └── index.html       # Admin panel (React SPA)
│   ├── middleware/
│   │   └── auth.js          # JWT authentication
│   └── routes/
│       ├── auth.js          # Login/logout
│       ├── institutes.js    # CRUD for institutes
│       ├── categories.js    # CRUD for categories
│       ├── coupons.js       # CRUD for coupons
│       ├── users.js         # User management
│       ├── broadcast.js     # Broadcast messages
│       └── config.js        # Extras & support config
├── config/
│   ├── supabase.js          # Supabase client
│   └── telegram.js          # Telegram config
├── db/
│   └── schema.sql           # Database schema
└── scripts/
    ├── setup-db.js          # Database setup (Node.js)
    └── init-db.sql          # SQL schema file
```

## API Endpoints

### Authentication
- `POST /admin/auth/login` - Login admin
- `POST /admin/auth/logout` - Logout admin
- `GET /admin/auth/me` - Get current admin

### Content Management
- `GET/POST /admin/institutes` - Manage institutes
- `GET/POST /admin/categories` - Manage categories
- `GET/POST /admin/coupons` - Manage coupons
- `GET /admin/config/extras` - Get extras/special offers
- `POST /admin/config/extras` - Update extras

### Broadcasting
- `POST /admin/broadcast` - Send broadcast to all users
- `GET /admin/broadcast/:id` - Get broadcast status
- `GET /admin/broadcasts` - Get broadcast history

### Users
- `GET /admin/users` - List users (paginated)
- `GET /admin/users/stats` - User statistics
- `PUT /admin/users/:telegramId/toggle-active` - Toggle user status

### Bot Webhook
- `POST /bot/webhook` - Telegram updates webhook
- `GET /bot/health` - Bot health check

## Bot Commands

### User Commands
- `/start` - Shows main menu with all categories
- Button clicks - Navigate through institutes, categories, and coupons

### Main Menu Options
- 📚 **Batches** - Browse institute batches and coupons
- 🧪 **Test Series** - Browse test series providers
- 🛍 **Store** - Browse store items
- 🎁 **Extras** - View special offers
- 🛠 **Support** - Get support contact info

## Message Formatting

All messages use **HTML formatting** with Telegram default bold:

```
<b>Bold text</b>
<code>Monospace code (for coupons)</code>
```

Examples:
```
<b>🧠 IIT-JEE Batches</b>

<b>Use the coupon below 👇</b>

<code>PWJEE2025</code>
```

## Navigation Flow

```
/start
  ↓
Main Menu (Reply Keyboard)
  ↓
[📚 Batches / 🧪 Test Series / 🛍 Store / 🎁 Extras / 🛠 Support]
  ↓
Section View (Inline Keyboard)
  ↓
[Institute → Category → Coupon]
  ↓
Coupon Display (Stays visible)
[⬅️ Back / 🏠 Main Menu]
```

## Keyboard Rules

- **Main Menu**: Reply Keyboard (persistent)
- **All Other Menus**: Inline Keyboard (buttons under message)
- **Navigation**: Delete previous message before showing new one
- **Coupon Display**: Keep message visible for easy reference

## Broadcasting

The broadcast system:
- Sends to all active users
- Rate limits at 30ms per message (Telegram friendly)
- Tracks sent/failed/blocked counts
- Logs all broadcast activities
- Shows real-time status in admin panel

## Database Schema

### users
- `telegram_id` (unique)
- `first_name`
- `username`
- `join_date`
- `active` (toggle tracking)

### institutes
- `name` (unique)
- `emoji`
- `sort_order`
- `active`

### categories
- `institute_id`
- `name`
- `emoji`
- `sort_order`
- `active`

### coupons
- `category_id`
- `code` (unique)
- `discount`
- `description`
- `sort_order`
- `active`

### extras
- `title`
- `content`
- `contact_username`

### admins
- `username` (unique)
- `password_hash` (bcryptjs)
- `telegram_id`

### broadcast_logs
- `admin_id`
- `message`
- `status` (pending/in_progress/completed/failed)
- `sent_count`
- `failed_count`
- `blocked_count`
- `completed_at`

## Deployment

### Vercel
1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on git push

### Other Platforms
1. Ensure Node.js 16+ available
2. Set all environment variables
3. Run `npm start`
4. Configure webhook URL to your server

## Security Notes

1. **Password Hashing**: All admin passwords use bcryptjs
2. **JWT Tokens**: Set strong `JWT_SECRET` in production
3. **Webhook**: Configure webhook URL after deployment
4. **Rate Limiting**: Broadcast has 30ms delay to avoid throttling
5. **RLS**: Consider enabling Row Level Security in Supabase for production
6. **Blocked Users**: System tracks users who block the bot

## Troubleshooting

### Bot not receiving messages
- Check webhook URL is public and correct
- Verify `TELEGRAM_BOT_TOKEN` is correct
- Run health check: `GET /bot/health`

### Database connection errors
- Verify `SUPABASE_URL` and `SUPABASE_ANON_KEY`
- Check database tables exist (run schema.sql)
- Ensure Supabase project is active

### Admin login fails
- Verify admin account exists in database
- Check password hash is correct
- Ensure `JWT_SECRET` is set

### Broadcast not sending
- Check all users have active status
- Verify bot token is correct
- Look for rate limiting errors in logs

## Development

```bash
# Start in development mode
npm run dev

# Install dependencies
npm install

# Setup database
npm run setup-db
```

## License

ISC
