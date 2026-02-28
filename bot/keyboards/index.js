/**
 * Keyboard Builders
 * Constructs Reply Keyboards and Inline Keyboards for Telegram
 */

// Main Menu - Reply Keyboard (used only for /start)
export function getMainMenuKeyboard() {
  return {
    keyboard: [
      [{ text: '📚 Batches' }],
      [{ text: '🧪 Test Series' }],
      [{ text: '🛍 Store' }],
      [{ text: '🎁 Extras' }],
      [{ text: '🛠 Support' }]
    ],
    resize_keyboard: true,
    one_time_keyboard: false
  };
}

// Institutes - Inline Keyboard
export function getInstitutesKeyboard(institutes) {
  const keyboard = institutes.map(institute => [
    {
      text: `${institute.emoji} ${institute.name}`,
      callback_data: `institute_${institute.id}`
    }
  ]);
  return { inline_keyboard: keyboard };
}

// Categories - Inline Keyboard
export function getCategoriesKeyboard(categories) {
  const keyboard = categories.map(category => [
    {
      text: `${category.emoji} ${category.name}`,
      callback_data: `category_${category.id}`
    }
  ]);
  
  // Add Back and Main Menu buttons
  keyboard.push([
    { text: '⬅️ Back', callback_data: 'back_to_institutes' }
  ]);
  keyboard.push([
    { text: '🏠 Main Menu', callback_data: 'main_menu' }
  ]);
  
  return { inline_keyboard: keyboard };
}

// Coupons - Inline Keyboard
export function getCouponsKeyboard(coupons) {
  const keyboard = coupons.map(coupon => [
    {
      text: `${coupon.code}`,
      callback_data: `coupon_${coupon.id}`
    }
  ]);
  
  // Add Back and Main Menu buttons
  keyboard.push([
    { text: '⬅️ Back', callback_data: 'back_to_categories' }
  ]);
  keyboard.push([
    { text: '🏠 Main Menu', callback_data: 'main_menu' }
  ]);
  
  return { inline_keyboard: keyboard };
}

// Coupon Details - Inline Keyboard (just Back and Main Menu)
export function getCouponDetailsKeyboard() {
  return {
    inline_keyboard: [
      [{ text: '⬅️ Back', callback_data: 'back_to_coupons' }],
      [{ text: '🏠 Main Menu', callback_data: 'main_menu' }]
    ]
  };
}

// Test Series Section - Inline Keyboard
export function getTestSeriesProvidersKeyboard(providers) {
  const keyboard = providers.map(provider => [
    {
      text: `${provider.emoji} ${provider.name}`,
      callback_data: `test_series_${provider.id}`
    }
  ]);
  
  keyboard.push([
    { text: '⬅️ Back', callback_data: 'back_main_menu' }
  ]);
  
  return { inline_keyboard: keyboard };
}

// Store Section - Inline Keyboard
export function getStoreItemsKeyboard(storeItems) {
  const keyboard = storeItems.map(item => [
    {
      text: `${item.emoji} ${item.name}`,
      callback_data: `store_item_${item.id}`
    }
  ]);
  
  keyboard.push([
    { text: '⬅️ Back', callback_data: 'back_main_menu' }
  ]);
  
  return { inline_keyboard: keyboard };
}

export default {
  getMainMenuKeyboard,
  getInstitutesKeyboard,
  getCategoriesKeyboard,
  getCouponsKeyboard,
  getCouponDetailsKeyboard,
  getTestSeriesProvidersKeyboard,
  getStoreItemsKeyboard
};
