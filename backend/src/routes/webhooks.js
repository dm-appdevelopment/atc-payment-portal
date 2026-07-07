const express = require('express');
const crypto = require('crypto');
const { markPaymentPaid, updatePaymentStatus, getPayment } = require('../services/paymentService');
const { PAYMENT_STATUS } = require('../utils/constants');

const router = express.Router();

function verifyRazorpaySignature(body, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return true;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(body))
    .digest('hex');

  return expected === signature;
}

router.post('/razorpay', express.json(), async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    if (!verifyRazorpaySignature(req.body, signature)) {
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const event = req.body.event;
    const payload = req.body.payload;

    if (event === 'payment_link.paid') {
      const paymentEntity = payload.payment_link?.entity;
      const paymentId = paymentEntity?.reference_id;

      if (paymentId) {
        const paymentData = payload.payment?.entity;
        await markPaymentPaid(paymentId, {
          transactionId: paymentData?.id || `rzp_${Date.now()}`,
          paymentTime: new Date().toISOString(),
          amount: (paymentData?.amount || 0) / 100,
          upiReference: paymentData?.vpa || paymentData?.bank || null,
        });
      }
    } else if (event === 'payment_link.expired') {
      const paymentId = payload.payment_link?.entity?.reference_id;
      if (paymentId) {
        await updatePaymentStatus(paymentId, { status: PAYMENT_STATUS.EXPIRED });
      }
    } else if (event === 'payment.failed') {
      const paymentId = payload.payment?.entity?.notes?.payment_id;
      if (paymentId) {
        await updatePaymentStatus(paymentId, { status: PAYMENT_STATUS.FAILED });
      }
    }

    res.json({ status: 'ok' });
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/generic', express.json(), async (req, res) => {
  const { paymentId, status, transactionId, upiReference, amount } = req.body;

  if (!paymentId) return res.status(400).json({ error: 'paymentId required' });

  const payment = await getPayment(paymentId);
  if (!payment) return res.status(404).json({ error: 'Payment not found' });

  if (status === PAYMENT_STATUS.PAID) {
    await markPaymentPaid(paymentId, { transactionId, upiReference, amount: amount || payment.amount });
  } else {
    await updatePaymentStatus(paymentId, { status });
  }

  res.json({ success: true });
});

module.exports = router;