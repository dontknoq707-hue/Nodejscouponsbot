/**
 * Admin Routes for Configuration
 * Manage extras, support username, and other config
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
 * GET /admin/config/extras
 * Get extras configuration
 */
router.get('/extras', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('extras')
      .select('*')
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    res.json({ extras: data || null });
  } catch (error) {
    console.error('[v0] Error fetching extras:', error);
    res.status(500).json({ error: 'Failed to fetch extras' });
  }
});

/**
 * POST /admin/config/extras
 * Create or update extras
 * Body: { title, content, contact_username }
 */
router.post('/extras', async (req, res) => {
  try {
    const { title, content, contact_username } = req.body;

    if (!title || !content || !contact_username) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Get existing extras
    const { data: existing } = await supabase
      .from('extras')
      .select('id')
      .limit(1)
      .single();

    let result;
    if (existing) {
      // Update existing
      result = await supabase
        .from('extras')
        .update({
          title,
          content,
          contact_username,
          updated_at: new Date().toISOString()
        })
        .eq('id', existing.id)
        .select();
    } else {
      // Create new
      result = await supabase
        .from('extras')
        .insert([{
          title,
          content,
          contact_username
        }])
        .select();
    }

    const { error, data } = result;
    if (error) throw error;

    res.json({ extras: data[0] });
  } catch (error) {
    console.error('[v0] Error updating extras:', error);
    res.status(500).json({ error: 'Failed to update extras' });
  }
});

/**
 * PUT /admin/config/support
 * Update support configuration
 * Body: { support_username }
 */
router.put('/support', async (req, res) => {
  try {
    const { support_username } = req.body;

    if (!support_username) {
      return res.status(400).json({ error: 'Support username is required' });
    }

    // Get existing extras
    const { data: existing } = await supabase
      .from('extras')
      .select('id')
      .limit(1)
      .single();

    let result;
    if (existing) {
      // Update contact_username field
      result = await supabase
        .from('extras')
        .update({
          contact_username: support_username,
          updated_at: new Date().toISOString()
        })
        .eq('id', existing.id)
        .select();
    } else {
      // Create new extras with support username
      result = await supabase
        .from('extras')
        .insert([{
          title: 'Support',
          content: 'Contact our support team',
          contact_username: support_username
        }])
        .select();
    }

    const { error, data } = result;
    if (error) throw error;

    res.json({ extras: data[0] });
  } catch (error) {
    console.error('[v0] Error updating support config:', error);
    res.status(500).json({ error: 'Failed to update support config' });
  }
});

export default router;
