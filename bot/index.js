/**
 * Telegram Bot Main Entry Point
 * Webhook-based bot handler
 */

import express from 'express';
import TelegramBot from 'node-telegram-bot-api';
import { handleMessage } from './handlers/messageHandler.js';
import { handleCallback } from './handlers/callbackHandler.js';

const router = express.Router();
const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  throw new Error('TELEGRAM_BOT_TOKEN environment variable is required');
}

const bot = new TelegramBot(token);

/**
 * Webhook endpoint for Telegram updates
 */
router.post('/webhook', express.json(), async (req, res) => {
  try {
    console.log('[v0] Received update from Telegram');
    
    const msg = req.body;

    if (msg.message) {
      console.log('[v0] Handling message:', msg.message.text);
      await handleMessage(msg.message, bot);
    } else if (msg.callback_query) {
      console.log('[v0] Handling callback query:', msg.callback_query.data);
      await handleCallback(msg.callback_query, bot);
    }

    // Always respond with 200 OK
    res.json({ ok: true });
  } catch (error) {
    console.error('[v0] Error processing update:', error);
    res.status(500).json({ ok: false, error: error.message });
  }
});

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({ status: 'ok', bot: 'running' });
});

export { bot, router };
