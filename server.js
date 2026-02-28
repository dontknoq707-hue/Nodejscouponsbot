/**
 * Main Express Server
 * Handles bot webhook and admin API
 */

import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Import routes
import { router as botRouter } from './bot/index.js';
import authRoutes from './admin/routes/auth.js';
import institutesRoutes from './admin/routes/institutes.js';
import categoriesRoutes from './admin/routes/categories.js';
import couponsRoutes from './admin/routes/coupons.js';
import usersRoutes from './admin/routes/users.js';
import broadcastRoutes from './admin/routes/broadcast.js';
import configRoutes from './admin/routes/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Bot webhook routes
app.use('/bot', botRouter);

// Admin API routes
app.use('/admin/auth', authRoutes);
app.use('/admin/institutes', institutesRoutes);
app.use('/admin/categories', categoriesRoutes);
app.use('/admin/coupons', couponsRoutes);
app.use('/admin/users', usersRoutes);
app.use('/admin/broadcast', broadcastRoutes);
app.use('/admin/config', configRoutes);

// Serve admin frontend
const adminPublicPath = path.join(__dirname, 'admin', 'public');
app.use(express.static(adminPublicPath));

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(adminPublicPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).json({ error: 'Not found' });
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[v0] Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`[v0] Server running on port ${PORT}`);
  console.log(`[v0] Bot webhook: POST /bot/webhook`);
  console.log(`[v0] Admin API: /admin/*`);
  console.log(`[v0] Admin UI: http://localhost:${PORT}`);
});

export default app;
