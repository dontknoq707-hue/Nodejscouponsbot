/**
 * Admin Routes for Categories Management
 * CRUD operations for categories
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
 * GET /admin/categories
 * Fetch all categories (with optional institute filter)
 */
router.get('/', async (req, res) => {
  try {
    const { instituteId } = req.query;
    
    let query = supabase.from('categories').select('*');
    
    if (instituteId) {
      query = query.eq('institute_id', instituteId);
    }

    const { data, error } = await query.order('sort_order', { ascending: true });

    if (error) throw error;
    res.json({ categories: data });
  } catch (error) {
    console.error('[v0] Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

/**
 * POST /admin/categories
 * Create new category
 * Body: { institute_id, name, emoji, sort_order }
 */
router.post('/', async (req, res) => {
  try {
    const { institute_id, name, emoji, sort_order } = req.body;

    if (!institute_id || !name) {
      return res.status(400).json({ error: 'Institute ID and name are required' });
    }

    const { data, error } = await supabase
      .from('categories')
      .insert([{
        institute_id,
        name,
        emoji: emoji || '📖',
        sort_order: sort_order ?? 0,
        active: true
      }])
      .select();

    if (error) throw error;
    res.status(201).json({ category: data[0] });
  } catch (error) {
    console.error('[v0] Error creating category:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

/**
 * PUT /admin/categories/:id
 * Update category
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, emoji, sort_order, active } = req.body;

    const { data, error } = await supabase
      .from('categories')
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
    res.json({ category: data[0] });
  } catch (error) {
    console.error('[v0] Error updating category:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
});

/**
 * DELETE /admin/categories/:id
 * Delete category
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ message: 'Category deleted' });
  } catch (error) {
    console.error('[v0] Error deleting category:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

export default router;
