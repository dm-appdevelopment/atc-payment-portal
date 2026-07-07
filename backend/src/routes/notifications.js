const express = require('express');
const { authenticate } = require('../middleware/auth');
const {
  getUserNotifications,
  markNotificationRead,
} = require('../services/notificationService');

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const notifications = await getUserNotifications(req.user.uid);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/read', async (req, res) => {
  try {
    await markNotificationRead(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;