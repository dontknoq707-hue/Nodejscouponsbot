/**
 * Admin Routes for Coupons Management
 * CRUD operations for coupons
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
 * GET /admin/coupons
 * Fetch all coupons (with optional category filter)
 */
router.get('/', async (req, res) => {
  try {
    const { categoryId } = req.query;
    
    let query = supabase.from('coupons').select('*');
    
    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const { data, error } = await query.order('sort_order', { ascending: true });

    if (error) throw error;
    res.json({ coupons: data });
  } catch (error) {
    console.error('[v0] Error fetching coupons:', error);
    res.status(500).json({ error: 'Failed to fetch coupons' });
  }
});

/**
 * POST /admin/coupons
 * Create new coupon
 * Body: { category_id, code, description, discount, sort_order }
 */
router.post('/', async (req, res) => {
  try {
    const { category_id, code, description, discount, sort_order } = req.body;

    if (!category_id || !code) {
      return res.status(400).json({ error: 'Category ID and code are required' });
    }

    const { data, error } = await supabase
      .from('coupons')
      .insert([{
        category_id,
        code: code.toUpperCase(),
        description: description || '',
        discount: discount || '',
        sort_order: sort_order ?? 0,
        active: true
      }])
      .select();

    if (error) throw error;
    res.status(201).json({ coupon: data[0] });
  } catch (error) {
    console.error('[v0] Error creating coupon:', error);
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});

/**
 * PUT /admin/coupons/:id
 * Update coupon
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { code, description, discount, sort_order, active } = req.body;

    const { data, error } = await supabase
      .from('coupons')
      .update({
        code: code ? code.toUpperCase() : code,
        description,
        discount,
        sort_order,
        active,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json({ coupon: data[0] });
  } catch (error) {
    console.error('[v0] Error updating coupon:', error);
    res.status(500).json({ error: 'Failed to update coupon' });
  }
});

/**
 * DELETE /admin/coupons/:id
 * Delete coupon
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('coupons')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ message: 'Coupon deleted' });
  } catch (error) {
    console.error('[v0] Error deleting coupon:', error);
    res.status(500).json({ error: 'Failed to delete coupon' });
  }
});

export default router;
