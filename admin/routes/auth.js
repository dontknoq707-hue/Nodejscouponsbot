/**
 * Admin Authentication Routes
 * /admin/login, /admin/logout, /admin/me
 */

import express from 'express';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';
import { generateToken, verifyToken, authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

/**
 * POST /admin/login
 * Request body: { username, password }
 * Response: { token, admin: { id, username } }
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    // Fetch admin from database
    const { data: admin, error } = await supabase
      .from('admins')
      .select('id, username, password_hash')
      .eq('username', username)
      .single();

    if (error || !admin) {
      console.log('[v0] Admin not found:', username);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, admin.password_hash);
    if (!passwordMatch) {
      console.log('[v0] Invalid password for admin:', username);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(admin.id, admin.username);

    // Set secure HTTP-only cookie
    res.cookie('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    console.log('[v0] Admin login successful:', username);
    res.json({
      token,
      admin: {
        id: admin.id,
        username: admin.username
      }
    });

  } catch (error) {
    console.error('[v0] Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /admin/logout
 * Clears the auth cookie
 */
router.post('/logout', (req, res) => {
  res.clearCookie('admin_token');
  res.json({ message: 'Logged out successfully' });
});

/**
 * GET /admin/me
 * Requires authentication
 * Returns current admin info
 */
router.get('/me', authenticateAdmin, async (req, res) => {
  try {
    const { data: admin } = await supabase
      .from('admins')
      .select('id, username')
      .eq('id', req.admin.adminId)
      .single();

    res.json({ admin });
  } catch (error) {
    console.error('[v0] Error fetching admin:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
