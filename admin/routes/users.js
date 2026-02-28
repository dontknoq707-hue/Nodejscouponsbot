/**
 * Admin Routes for Users Management
 * View and manage bot users
 */

import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

router.use(authenticateAdmin);

/**
 * GET /admin/users
 * Fetch all users with pagination
 * Query params: page, limit
 */
router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const { data, error, count } = await supabase
      .from('users')
      .select('*', { count: 'exact' })
      .order('join_date', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    res.json({
      users: data,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('[v0] Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

/**
 * GET /admin/users/stats
 * Get user statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('active, join_date');

    if (error) throw error;

    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.active).length;
    const inactiveUsers = totalUsers - activeUsers;

    // Count users joined in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const newUsers = users.filter(u => new Date(u.join_date) > sevenDaysAgo).length;

    res.json({
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        newUsersLast7Days: newUsers
      }
    });
  } catch (error) {
    console.error('[v0] Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

/**
 * PUT /admin/users/:telegramId/toggle-active
 * Toggle user active status
 */
router.put('/:telegramId/toggle-active', async (req, res) => {
  try {
    const { telegramId } = req.params;

    const { data: user } = await supabase
      .from('users')
      .select('active')
      .eq('telegram_id', telegramId)
      .single();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { data, error } = await supabase
      .from('users')
      .update({
        active: !user.active,
        updated_at: new Date().toISOString()
      })
      .eq('telegram_id', telegramId)
      .select();

    if (error) throw error;
    res.json({ user: data[0] });
  } catch (error) {
    console.error('[v0] Error toggling user status:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

export default router;
