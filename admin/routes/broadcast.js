/**
 * Admin Routes for Broadcast
 * Send messages to all users
 */

import express from 'express';
import { createClient } from '@supabase/supabase-js';
import TelegramBot from 'node-telegram-bot-api';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const token = process.env.TELEGRAM_BOT_TOKEN;
const bot = new TelegramBot(token);

router.use(authenticateAdmin);

// Rate limiting: 30ms delay between messages to avoid Telegram throttling
const BROADCAST_DELAY_MS = 30;

/**
 * POST /admin/broadcast
 * Send message to all users
 * Body: { message }
 */
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Create broadcast log entry
    const { data: logEntry, error: logError } = await supabase
      .from('broadcast_logs')
      .insert([{
        admin_id: req.admin.adminId,
        message,
        status: 'in_progress'
      }])
      .select()
      .single();

    if (logError) throw logError;

    console.log('[v0] Starting broadcast:', logEntry.id);

    // Respond immediately
    res.json({
      broadcastId: logEntry.id,
      message: 'Broadcast started',
      status: 'in_progress'
    });

    // Process broadcast asynchronously
    processBroadcast(logEntry.id, message, req.admin.adminId);

  } catch (error) {
    console.error('[v0] Error starting broadcast:', error);
    res.status(500).json({ error: 'Failed to start broadcast' });
  }
});

/**
 * GET /admin/broadcast/:id
 * Get broadcast status
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: log, error } = await supabase
      .from('broadcast_logs')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !log) {
      return res.status(404).json({ error: 'Broadcast not found' });
    }

    res.json({ broadcast: log });
  } catch (error) {
    console.error('[v0] Error fetching broadcast:', error);
    res.status(500).json({ error: 'Failed to fetch broadcast' });
  }
});

/**
 * GET /admin/broadcasts
 * Get all broadcast logs
 */
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('broadcast_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    res.json({ broadcasts: data });
  } catch (error) {
    console.error('[v0] Error fetching broadcasts:', error);
    res.status(500).json({ error: 'Failed to fetch broadcasts' });
  }
});

/**
 * Process broadcast asynchronously
 */
async function processBroadcast(broadcastId, message, adminId) {
  try {
    // Fetch all active users
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('telegram_id')
      .eq('active', true);

    if (usersError) throw usersError;

    const totalUsers = users.length;
    let sentCount = 0;
    let failedCount = 0;
    let blockedCount = 0;

    console.log(`[v0] Broadcasting to ${totalUsers} users`);

    // Send message to each user with rate limiting
    for (const user of users) {
      try {
        await bot.sendMessage(user.telegram_id, message, {
          parse_mode: 'HTML'
        });
        sentCount++;
        console.log(`[v0] Sent to ${user.telegram_id}`);
      } catch (error) {
        if (error.message.includes('blocked by the user')) {
          blockedCount++;
          console.log(`[v0] User blocked: ${user.telegram_id}`);
        } else {
          failedCount++;
          console.log(`[v0] Failed to send to ${user.telegram_id}:`, error.message);
        }
      }

      // Rate limiting delay
      await new Promise(resolve => setTimeout(resolve, BROADCAST_DELAY_MS));
    }

    // Update broadcast log
    const { error: updateError } = await supabase
      .from('broadcast_logs')
      .update({
        status: 'completed',
        sent_count: sentCount,
        failed_count: failedCount,
        blocked_count: blockedCount,
        total_users: totalUsers,
        completed_at: new Date().toISOString()
      })
      .eq('id', broadcastId);

    if (updateError) {
      console.error('[v0] Error updating broadcast log:', updateError);
    }

    console.log(`[v0] Broadcast ${broadcastId} completed: sent=${sentCount}, failed=${failedCount}, blocked=${blockedCount}`);

  } catch (error) {
    console.error('[v0] Error processing broadcast:', error);

    // Update broadcast status to failed
    await supabase
      .from('broadcast_logs')
      .update({
        status: 'failed',
        completed_at: new Date().toISOString()
      })
      .eq('id', broadcastId);
  }
}

export default router;
