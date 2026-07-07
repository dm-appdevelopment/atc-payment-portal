const { getAuth } = require('../config/firebase');

async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = header.split('Bearer ')[1];
  const auth = getAuth();

  if (!auth) {
    req.user = { uid: 'demo-admin', role: 'admin', name: 'Demo Admin', email: 'admin@demo.com' };
    return next();
  }

  try {
    const decoded = await auth.verifyIdToken(token);
    const role = decoded.role || 'telecaller';
    const name = decoded.name || decoded.email;

    const { getDb } = require('../config/firebase');
    const db = getDb();
    if (db) {
      const userDoc = await db.collection('users').doc(decoded.uid).get();
      if (userDoc.exists) {
        const data = userDoc.data();
        req.user = {
          uid: decoded.uid,
          email: decoded.email,
          role: data.role || role,
          name: data.name || name,
        };
        return next();
      }
    }

    req.user = { uid: decoded.uid, email: decoded.email, role, name };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

module.exports = { authenticate, requireRole };