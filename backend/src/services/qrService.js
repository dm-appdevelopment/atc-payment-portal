const QRCode = require('qrcode');

function buildUpiString({ vpa, merchantName, amount, purpose, paymentId }) {
  const params = new URLSearchParams({
    pa: vpa,
    pn: merchantName,
    am: String(amount),
    cu: 'INR',
    tn: `${purpose} - ${paymentId}`,
  });
  return `upi://pay?${params.toString()}`;
}

async function generateUpiQR(paymentData) {
  const vpa = process.env.UPI_VPA || 'agarwaltaxconprivatelimited@aubank';
  const merchantName = process.env.UPI_MERCHANT_NAME || 'Agarwal Taxcon Pvt. Ltd.';

  const upiString = buildUpiString({
    vpa,
    merchantName,
    amount: paymentData.amount,
    purpose: paymentData.purpose,
    paymentId: paymentData.paymentId,
  });

  const qrDataUrl = await QRCode.toDataURL(upiString, {
    width: 300,
    margin: 2,
    color: { dark: '#0F172A', light: '#FFFFFF' },
  });

  return { upiString, qrDataUrl };
}

module.exports = { generateUpiQR, buildUpiString };