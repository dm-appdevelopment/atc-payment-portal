const { v4: uuidv4 } = require('uuid');

function generatePaymentId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = uuidv4().split('-')[0].toUpperCase();
  return `ATC-${timestamp}-${random}`;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function getDateRange(period) {
  const now = new Date();
  const start = new Date();

  switch (period) {
    case 'daily':
      start.setHours(0, 0, 0, 0);
      break;
    case 'weekly':
      start.setDate(now.getDate() - 7);
      start.setHours(0, 0, 0, 0);
      break;
    case 'monthly':
      start.setMonth(now.getMonth(), 1);
      start.setHours(0, 0, 0, 0);
      break;
    default:
      start.setHours(0, 0, 0, 0);
  }

  return { start, end: now };
}

function sanitizePhone(phone) {
  return phone.replace(/\D/g, '').slice(-10);
}

function calculateAmountWithGst(baseAmount) {
  const GST_PERCENT = 18;
  const base = Math.round(Number(baseAmount) * 100) / 100;
  const gstAmount = Math.round(base * (GST_PERCENT / 100) * 100) / 100;
  const total = Math.round((base + gstAmount) * 100) / 100;
  return { baseAmount: base, gstPercent: GST_PERCENT, gstAmount, amount: total };
}

module.exports = {
  generatePaymentId,
  formatCurrency,
  getDateRange,
  sanitizePhone,
  calculateAmountWithGst,
};