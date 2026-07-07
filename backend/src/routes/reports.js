const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { queryPayments } = require('../services/paymentService');
const { exportToExcel, exportToPDF, generateReceiptPDF } = require('../services/exportService');

const router = express.Router();

router.use(authenticate);

router.get('/export/excel', requireRole('admin'), async (req, res) => {
  try {
    const payments = await queryPayments(req.query, req.user);
    const buffer = await exportToExcel(payments);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=payment-report.xlsx');
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/export/pdf', requireRole('admin'), async (req, res) => {
  try {
    const payments = await queryPayments(req.query, req.user);
    const buffer = await exportToPDF(payments);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=payment-report.pdf');
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/receipt/:paymentId', async (req, res) => {
  try {
    const { getPayment } = require('../services/paymentService');
    const payment = await getPayment(req.params.paymentId);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });

    const buffer = await generateReceiptPDF(payment);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=receipt-${payment.paymentId}.pdf`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;