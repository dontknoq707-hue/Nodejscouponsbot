/**
 * Message Formatter
 * Ensures all messages use HTML formatting as per Telegram requirements
 */

export function boldText(text) {
  return `<b>${text}</b>`;
}

export function codeText(text) {
  return `<code>${text}</code>`;
}

export function formatCoupon(couponCode, description = '') {
  let message = '';
  if (description) {
    message += `${description}\n\n`;
  }
  message += codeText(couponCode);
  return message;
}

export function formatMainMenu() {
  return boldText('🏠 Menu');
}

export function formatWelcome() {
  return boldText('Welcome to PW Coupons Bot 🎓💸') + 
         '\n\n' + 
         boldText('Select your discount category below 👇');
}

export function formatBatchesSection() {
  return boldText('📚 Batches') + 
         '\n\n' + 
         boldText('Select an institute 👇');
}

export function formatTestSeriesSection() {
  return boldText('🧪 Test Series') + 
         '\n\n' + 
         boldText('Select a test series provider 👇');
}

export function formatStoreSection() {
  return boldText('🛍 Store') + 
         '\n\n' + 
         boldText('Select from store offers 👇');
}

export function formatCategoryMessage(instituteName, categoryName) {
  return boldText(`📚 ${categoryName} - ${instituteName}`) + 
         '\n\n' + 
         boldText('Select a coupon 👇');
}

export function formatCouponMessage(instituteName, categoryName, couponCode, discount = '') {
  let message = boldText(`🧠 ${categoryName}`);
  message += '\n\n';
  message += boldText('Use the coupon below 👇');
  message += '\n\n';
  message += codeText(couponCode);
  if (discount) {
    message += '\n\n' + boldText(`Discount: ${discount}`);
  }
  return message;
}

export function formatExtrasMessage(title, content, contactUsername) {
  let message = boldText(`🎁 ${title}`);
  message += '\n\n';
  message += boldText(content);
  message += '\n\n';
  message += boldText('Contact to avail:');
  message += '\n';
  message += boldText(`@${contactUsername}`);
  return message;
}

export function formatSupportMessage(supportUsername) {
  let message = boldText('🛠 Need Help?');
  message += '\n\n';
  message += boldText('Contact our support executive:');
  message += '\n';
  message += boldText(`@${supportUsername}`);
  return message;
}
