/**
 * Message Handler
 * Handles incoming text messages from users
 */

import { createClient } from '@supabase/supabase-js';
import TelegramBot from 'node-telegram-bot-api';
import * as formatter from '../messages/formatter.js';
import * as keyboards from '../keyboards/index.js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function handleMessage(msg, bot) {
  const chatId = msg.chat.id;
  const text = msg.text;
  const telegramId = msg.from.id;
  const firstName = msg.from.first_name;
  const username = msg.from.username;

  try {
    // Store or update user in database
    await storeUser(telegramId, firstName, username);

    // /start command
    if (text === '/start') {
      await handleStartCommand(chatId, telegramId, bot);
      return;
    }

    // Main Menu button clicks (Reply Keyboard)
    if (text === '📚 Batches') {
      await handleBatchesClick(chatId, bot);
      return;
    }

    if (text === '🧪 Test Series') {
      await handleTestSeriesClick(chatId, bot);
      return;
    }

    if (text === '🛍 Store') {
      await handleStoreClick(chatId, bot);
      return;
    }

    if (text === '🎁 Extras') {
      await handleExtrasClick(chatId, bot);
      return;
    }

    if (text === '🛠 Support') {
      await handleSupportClick(chatId, bot);
      return;
    }

    // Default message - show main menu
    await sendMainMenu(chatId, bot);

  } catch (error) {
    console.error('[v0] Error handling message:', error);
    bot.sendMessage(chatId, formatter.boldText('❌ An error occurred. Please try again.'), {
      parse_mode: 'HTML'
    });
  }
}

async function storeUser(telegramId, firstName, username) {
  const { data: existingUser } = await supabase
    .from('users')
    .select('id')
    .eq('telegram_id', telegramId)
    .single();

  if (!existingUser) {
    await supabase.from('users').insert({
      telegram_id: telegramId,
      first_name: firstName,
      username: username,
      is_bot: false,
      active: true
    });
  }
}

async function handleStartCommand(chatId, telegramId, bot) {
  // Send two messages as per spec
  // Message 1: 🏠 Menu
  await bot.sendMessage(chatId, formatter.formatMainMenu(), {
    parse_mode: 'HTML'
  });

  // Message 2: Welcome message with keyboard
  await bot.sendMessage(
    chatId,
    formatter.formatWelcome(),
    {
      parse_mode: 'HTML',
      reply_markup: keyboards.getMainMenuKeyboard()
    }
  );
}

async function handleBatchesClick(chatId, bot) {
  // Fetch institutes from database
  const { data: institutes, error } = await supabase
    .from('institutes')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (error || !institutes || institutes.length === 0) {
    await bot.sendMessage(
      chatId,
      formatter.boldText('❌ No institutes available'),
      { parse_mode: 'HTML' }
    );
    return;
  }

  // Send institutes message with inline keyboard
  await bot.sendMessage(
    chatId,
    formatter.formatBatchesSection(),
    {
      parse_mode: 'HTML',
      reply_markup: keyboards.getInstitutesKeyboard(institutes)
    }
  );
}

async function handleTestSeriesClick(chatId, bot) {
  // For now, send placeholder message
  await bot.sendMessage(
    chatId,
    formatter.formatTestSeriesSection(),
    {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [{ text: '⬅️ Back', callback_data: 'back_main_menu' }]
        ]
      }
    }
  );
}

async function handleStoreClick(chatId, bot) {
  // For now, send placeholder message
  await bot.sendMessage(
    chatId,
    formatter.formatStoreSection(),
    {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [{ text: '⬅️ Back', callback_data: 'back_main_menu' }]
        ]
      }
    }
  );
}

async function handleExtrasClick(chatId, bot) {
  // Fetch extras from database
  const { data: extras, error } = await supabase
    .from('extras')
    .select('*')
    .limit(1)
    .single();

  if (error || !extras) {
    await bot.sendMessage(
      chatId,
      formatter.boldText('🎁 Special Offer') + '\n\n' + 
      formatter.boldText('No extras available at the moment.'),
      { parse_mode: 'HTML' }
    );
    return;
  }

  const message = formatter.formatExtrasMessage(
    extras.title,
    extras.content,
    extras.contact_username
  );

  await bot.sendMessage(chatId, message, {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [{ text: '🏠 Main Menu', callback_data: 'main_menu' }]
      ]
    }
  });
}

async function handleSupportClick(chatId, bot) {
  // Fetch support username from extras table
  const { data: extras } = await supabase
    .from('extras')
    .select('contact_username')
    .limit(1)
    .single();

  const supportUsername = extras?.contact_username || 'support_username';
  const message = formatter.formatSupportMessage(supportUsername);

  await bot.sendMessage(chatId, message, {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [{ text: '🏠 Main Menu', callback_data: 'main_menu' }]
      ]
    }
  });
}

async function sendMainMenu(chatId, bot) {
  await bot.sendMessage(
    chatId,
    formatter.formatMainMenu(),
    { parse_mode: 'HTML' }
  );

  await bot.sendMessage(
    chatId,
    formatter.formatWelcome(),
    {
      parse_mode: 'HTML',
      reply_markup: keyboards.getMainMenuKeyboard()
    }
  );
}

export default { handleMessage };
