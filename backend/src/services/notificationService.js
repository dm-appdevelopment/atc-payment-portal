const { getDb } = require('../config/firebase');

async function createNotification({ userId, type, title, message, paymentId }) {
  const db = getDb();
  if (!db) return null;

  const notification = {
    userId,
    type,
    title,
    message,
    paymentId: paymentId || null,
    read: false,
    createdAt: new Date().toISOString(),
  };

  const doc = await db.collection('notifications').add(notification);
  return { id: doc.id, ...notification };
}

async function notifyPaymentSuccess(payment) {
  const db = getDb();
  if (!db) return;

  const admins = await db.collection('users').where('role', '==', 'admin').get();
  const notifications = [];

  for (const adminDoc of admins.docs) {
    notifications.push(
      createNotification({
        userId: adminDoc.id,
        type: 'payment_success',
        title: 'Payment Received',
        message: `₹${payment.amount} received from ${payment.clientName}`,
        paymentId: payment.paymentId,
      })
    );
  }

  if (payment.telecallerId) {
    notifications.push(
      createNotification({
        userId: payment.telecallerId,
        type: 'payment_success',
        title: 'Payment Received',
        message: `₹${payment.amount} received from ${payment.clientName}`,
        paymentId: payment.paymentId,
      })
    );
  }

  await Promise.all(notifications);
}

async function getUserNotifications(userId, limit = 20) {
  const db = getDb();
  if (!db) return [];

  const snapshot = await db
    .collection('notifications')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

async function markNotificationRead(notificationId) {
  const db = getDb();
  if (!db) return;
  await db.collection('notifications').doc(notificationId).update({ read: true });
}

module.exports = {
  createNotification,
  notifyPaymentSuccess,
  getUserNotifications,
  markNotificationRead,
};