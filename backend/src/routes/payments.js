const express = require('express');
const { authenticate } = require('../middleware/auth');
const {
  createPaymentRequest,
  getPayment,
  queryPayments,
  updatePaymentStatus,
} = require('../services/paymentService');
const { SERVICE_CATEGORIES } = require('../utils/constants');

const router = express.Router();

router.get('/categories', (req, res) => {
  res.json(SERVICE_CATEGORIES);
});

router.get('/public/:paymentId', async (req, res) => {
  try {
    const payment = await getPayment(req.params.paymentId);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });

    res.json({
      paymentId: payment.paymentId,
      clientName: payment.clientName,
      baseAmount: payment.baseAmount,
      gstAmount: payment.gstAmount,
      gstPercent: payment.gstPercent,
      amount: payment.amount,
      purpose: payment.purpose,
      status: payment.status,
      paymentLink: payment.paymentLink,
      qrDataUrl: payment.qrDataUrl,
      upiString: payment.upiString,
      createdAt: payment.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.use(authenticate);

router.post('/', async (req, res) => {
  try {
    const payment = await createPaymentRequest(req.body, req.user);
    res.status(201).json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const payments = await queryPayments(req.query, req.user);
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:paymentId', async (req, res) => {
  try {
    const payment = await getPayment(req.params.paymentId);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });

    if (req.user.role === 'telecaller' && payment.telecallerId !== req.user.uid) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:paymentId/status', async (req, res) => {
  try {
    const payment = await updatePaymentStatus(req.params.paymentId, req.body);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;