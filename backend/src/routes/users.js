const express = require('express');
const { getAuth, getDb } = require('../config/firebase');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.use(requireRole('admin'));

router.get('/', async (req, res) => {
  try {
    const db = getDb();
    if (!db) return res.json([]);

    const snapshot = await db.collection('users').get();
    const users = snapshot.docs.map((doc) => {
      const { password, ...data } = doc.data();
      return { id: doc.id, ...data };
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { email, password, name, phone, role } = req.body;
    const auth = getAuth();
    const db = getDb();

    if (!auth || !db) {
      return res.status(503).json({ error: 'Firebase not configured' });
    }

    const userRecord = await auth.createUser({ email, password, displayName: name });

    await auth.setCustomUserClaims(userRecord.uid, { role: role || 'telecaller', name });

    const userData = {
      email,
      name,
      phone: phone || '',
      role: role || 'telecaller',
      active: true,
      createdAt: new Date().toISOString(),
      createdBy: req.user.uid,
    };

    await db.collection('users').doc(userRecord.uid).set(userData);
    res.status(201).json({ id: userRecord.uid, ...userData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const db = getDb();
    const auth = getAuth();
    if (!db) return res.status(503).json({ error: 'Firebase not configured' });

    const { name, phone, role, active } = req.body;
    const updates = { updatedAt: new Date().toISOString() };
    if (name) updates.name = name;
    if (phone) updates.phone = phone;
    if (role) updates.role = role;
    if (active !== undefined) updates.active = active;

    await db.collection('users').doc(req.params.id).update(updates);

    if (auth && (name || role)) {
      await auth.setCustomUserClaims(req.params.id, {
        role: role || undefined,
        name: name || undefined,
      });
    }

    const doc = await db.collection('users').doc(req.params.id).get();
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const auth = getAuth();
    const db = getDb();
    if (!auth || !db) return res.status(503).json({ error: 'Firebase not configured' });

    await auth.updateUser(req.params.id, { disabled: true });
    await db.collection('users').doc(req.params.id).update({
      active: false,
      disabledAt: new Date().toISOString(),
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;