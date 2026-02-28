/**
 * Callback Handler
 * Handles inline button clicks (callback queries)
 */

import { createClient } from '@supabase/supabase-js';
import * as formatter from '../messages/formatter.js';
import * as keyboards from '../keyboards/index.js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Store navigation state in memory (in production, use Redis or database)
const navigationState = new Map();

export async function handleCallback(query, bot) {
  const chatId = query.message.chat.id;
  const messageId = query.message.message_id;
  const callbackData = query.data;
  const queryId = query.id;

  try {
    // Always answer callback query (MANDATORY as per spec)
    await bot.answerCallbackQuery(queryId);

    // Route based on callback_data
    if (callbackData === 'main_menu') {
      await handleMainMenuClick(chatId, messageId, bot);
      return;
    }

    if (callbackData === 'back_main_menu') {
      await handleBackMainMenu(chatId, messageId, bot);
      return;
    }

    if (callbackData === 'back_to_institutes') {
      await handleBackToInstitutes(chatId, messageId, bot);
      return;
    }

    if (callbackData === 'back_to_categories') {
      await handleBackToCategories(chatId, messageId, bot);
      return;
    }

    if (callbackData === 'back_to_coupons') {
      await handleBackToCoupons(chatId, messageId, bot);
      return;
    }

    // Institute selection
    if (callbackData.startsWith('institute_')) {
      const instituteId = parseInt(callbackData.split('_')[1]);
      await handleInstituteSelection(chatId, messageId, instituteId, bot);
      return;
    }

    // Category selection
    if (callbackData.startsWith('category_')) {
      const categoryId = parseInt(callbackData.split('_')[1]);
      await handleCategorySelection(chatId, messageId, categoryId, bot);
      return;
    }

    // Coupon selection
    if (callbackData.startsWith('coupon_')) {
      const couponId = parseInt(callbackData.split('_')[1]);
      await handleCouponSelection(chatId, messageId, couponId, bot);
      return;
    }

  } catch (error) {
    console.error('[v0] Error handling callback:', error);
    await bot.answerCallbackQuery(queryId, { text: '❌ An error occurred' });
  }
}

async function handleMainMenuClick(chatId, messageId, bot) {
  // Delete current message
  try {
    await bot.deleteMessage(chatId, messageId);
  } catch (e) {
    console.log('[v0] Could not delete message:', e.message);
  }

  // Send main menu
  await bot.sendMessage(chatId, formatter.formatMainMenu(), {
    parse_mode: 'HTML'
  });

  await bot.sendMessage(
    chatId,
    formatter.formatWelcome(),
    {
      parse_mode: 'HTML',
      reply_markup: keyboards.getMainMenuKeyboard()
    }
  );

  navigationState.delete(chatId);
}

async function handleBackMainMenu(chatId, messageId, bot) {
  await handleMainMenuClick(chatId, messageId, bot);
}

async function handleBackToInstitutes(chatId, messageId, bot) {
  // Delete current category/coupon message
  try {
    await bot.deleteMessage(chatId, messageId);
  } catch (e) {
    console.log('[v0] Could not delete message:', e.message);
  }

  // Get the institute from navigation state
  const state = navigationState.get(chatId) || {};
  const instituteId = state.instituteId;

  if (!instituteId) {
    // Go back to institutes list
    const { data: institutes } = await supabase
      .from('institutes')
      .select('*')
      .eq('active', true)
      .order('sort_order', { ascending: true });

    if (institutes && institutes.length > 0) {
      await bot.sendMessage(
        chatId,
        formatter.formatBatchesSection(),
        {
          parse_mode: 'HTML',
          reply_markup: keyboards.getInstitutesKeyboard(institutes)
        }
      );
    }
    return;
  }

  // Re-fetch and send categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('institute_id', instituteId)
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (categories && categories.length > 0) {
    await bot.sendMessage(
      chatId,
      formatter.formatCategoryMessage(
        state.instituteName || 'Institute',
        'Categories'
      ),
      {
        parse_mode: 'HTML',
        reply_markup: keyboards.getCategoriesKeyboard(categories)
      }
    );
  }
}

async function handleBackToCategories(chatId, messageId, bot) {
  // Delete current coupon message
  try {
    await bot.deleteMessage(chatId, messageId);
  } catch (e) {
    console.log('[v0] Could not delete message:', e.message);
  }

  const state = navigationState.get(chatId) || {};
  const categoryId = state.categoryId;

  if (!categoryId) {
    await handleBackToInstitutes(chatId, messageId, bot);
    return;
  }

  // Re-fetch and send coupons
  const { data: coupons } = await supabase
    .from('coupons')
    .select('*')
    .eq('category_id', categoryId)
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (coupons && coupons.length > 0) {
    await bot.sendMessage(
      chatId,
      formatter.formatCategoryMessage(
        state.instituteName || 'Institute',
        state.categoryName || 'Category'
      ),
      {
        parse_mode: 'HTML',
        reply_markup: keyboards.getCouponsKeyboard(coupons)
      }
    );
  }
}

async function handleBackToCoupons(chatId, messageId, bot) {
  // Delete current coupon detail message
  try {
    await bot.deleteMessage(chatId, messageId);
  } catch (e) {
    console.log('[v0] Could not delete message:', e.message);
  }

  await handleBackToCategories(chatId, messageId, bot);
}

async function handleInstituteSelection(chatId, messageId, instituteId, bot) {
  // Delete institute selection message
  try {
    await bot.deleteMessage(chatId, messageId);
  } catch (e) {
    console.log('[v0] Could not delete message:', e.message);
  }

  // Fetch institute name
  const { data: institute } = await supabase
    .from('institutes')
    .select('name')
    .eq('id', instituteId)
    .single();

  // Store navigation state
  navigationState.set(chatId, {
    instituteId,
    instituteName: institute?.name || 'Institute'
  });

  // Fetch categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('institute_id', instituteId)
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (!categories || categories.length === 0) {
    await bot.sendMessage(
      chatId,
      formatter.boldText('❌ No categories available'),
      { parse_mode: 'HTML' }
    );
    return;
  }

  // Send categories message
  await bot.sendMessage(
    chatId,
    formatter.formatCategoryMessage(institute?.name || 'Institute', 'Categories'),
    {
      parse_mode: 'HTML',
      reply_markup: keyboards.getCategoriesKeyboard(categories)
    }
  );
}

async function handleCategorySelection(chatId, messageId, categoryId, bot) {
  // Delete category selection message
  try {
    await bot.deleteMessage(chatId, messageId);
  } catch (e) {
    console.log('[v0] Could not delete message:', e.message);
  }

  // Fetch category name
  const { data: category } = await supabase
    .from('categories')
    .select('name')
    .eq('id', categoryId)
    .single();

  // Update navigation state
  const state = navigationState.get(chatId) || {};
  state.categoryId = categoryId;
  state.categoryName = category?.name || 'Category';
  navigationState.set(chatId, state);

  // Fetch coupons
  const { data: coupons } = await supabase
    .from('coupons')
    .select('*')
    .eq('category_id', categoryId)
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (!coupons || coupons.length === 0) {
    await bot.sendMessage(
      chatId,
      formatter.boldText('❌ No coupons available'),
      { parse_mode: 'HTML' }
    );
    return;
  }

  // Send coupons message
  await bot.sendMessage(
    chatId,
    formatter.formatCategoryMessage(state.instituteName || 'Institute', category?.name || 'Category'),
    {
      parse_mode: 'HTML',
      reply_markup: keyboards.getCouponsKeyboard(coupons)
    }
  );
}

async function handleCouponSelection(chatId, messageId, couponId, bot) {
  // Fetch coupon details
  const { data: coupon } = await supabase
    .from('coupons')
    .select('*')
    .eq('id', couponId)
    .single();

  if (!coupon) {
    await bot.sendMessage(
      chatId,
      formatter.boldText('❌ Coupon not found'),
      { parse_mode: 'HTML' }
    );
    return;
  }

  const state = navigationState.get(chatId) || {};

  // Send coupon detail message - DO NOT DELETE THIS MESSAGE
  await bot.sendMessage(
    chatId,
    formatter.formatCouponMessage(
      state.instituteName || 'Institute',
      state.categoryName || 'Category',
      coupon.code,
      coupon.discount
    ),
    {
      parse_mode: 'HTML',
      reply_markup: keyboards.getCouponDetailsKeyboard()
    }
  );
}

export default { handleCallback };
