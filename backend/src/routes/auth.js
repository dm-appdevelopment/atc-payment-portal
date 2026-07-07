const express = require('express');
const { getAuth, getDb } = require('../config/firebase');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/me', authenticate, async (req, res) => {
  try {
    const db = getDb();
    if (db) {
      const userDoc = await db.collection('users').doc(req.user.uid).get();
      if (userDoc.exists) {
        return res.json({ id: userDoc.id, ...userDoc.data() });
      }
    }
    res.json(req.user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/setup-claims', authenticate, async (req, res) => {
  try {
    const auth = getAuth();
    if (!auth) return res.status(503).json({ error: 'Firebase not configured' });

    await auth.setCustomUserClaims(req.user.uid, {
      role: req.body.role || 'telecaller',
      name: req.body.name || req.user.email,
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;