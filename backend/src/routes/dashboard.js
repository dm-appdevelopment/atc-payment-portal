const express = require('express');
const { authenticate } = require('../middleware/auth');
const { getDashboardStats } = require('../services/paymentService');

const router = express.Router();

router.use(authenticate);

router.get('/stats', async (req, res) => {
  try {
    const stats = await getDashboardStats(req.user);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;