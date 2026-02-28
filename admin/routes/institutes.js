/**
 * Admin Routes for Institutes Management
 * CRUD operations for institutes
 */

import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Require authentication for all routes
router.use(authenticateAdmin);

/**
 * GET /admin/institutes
 * Fetch all institutes
 */
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('institutes')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) throw error;
    res.json({ institutes: data });
  } catch (error) {
    console.error('[v0] Error fetching institutes:', error);
    res.status(500).json({ error: 'Failed to fetch institutes' });
  }
});

/**
 * POST /admin/institutes
 * Create new institute
 * Body: { name, emoji, sort_order }
 */
router.post('/', async (req, res) => {
  try {
    const { name, emoji, sort_order } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const { data, error } = await supabase
      .from('institutes')
      .insert([{
        name,
        emoji: emoji || '📚',
        sort_order: sort_order ?? 0,
        active: true
      }])
      .select();

    if (error) throw error;
    res.status(201).json({ institute: data[0] });
  } catch (error) {
    console.error('[v0] Error creating institute:', error);
    res.status(500).json({ error: 'Failed to create institute' });
  }
});

/**
 * PUT /admin/institutes/:id
 * Update institute
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, emoji, sort_order, active } = req.body;

    const { data, error } = await supabase
      .from('institutes')
      .update({
        name,
        emoji,
        sort_order,
        active,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json({ institute: data[0] });
  } catch (error) {
    console.error('[v0] Error updating institute:', error);
    res.status(500).json({ error: 'Failed to update institute' });
  }
});

/**
 * DELETE /admin/institutes/:id
 * Delete institute
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('institutes')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ message: 'Institute deleted' });
  } catch (error) {
    console.error('[v0] Error deleting institute:', error);
    res.status(500).json({ error: 'Failed to delete institute' });
  }
});

export default router;
