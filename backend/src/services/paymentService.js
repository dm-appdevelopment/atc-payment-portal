const { getDb } = require('../config/firebase');
const { getRazorpay } = require('../config/razorpay');
const { generatePaymentId, calculateAmountWithGst } = require('../utils/helpers');
const { PAYMENT_STATUS } = require('../utils/constants');
const { generateUpiQR } = require('./qrService');
const { notifyPaymentSuccess } = require('./notificationService');

const demoPayments = [];

function getCollection() {
  const db = getDb();
  return db ? db.collection('payments') : null;
}

async function createPaymentRequest(data, telecaller) {
  const paymentId = generatePaymentId();
  const now = new Date().toISOString();

  const baseAmount = Number(data.baseAmount ?? data.amount);
  const { baseAmount: base, gstPercent, gstAmount, amount: total } =
    calculateAmountWithGst(baseAmount);

  const payment = {
    paymentId,
    clientName: data.clientName,
    mobileNumber: data.mobileNumber,
    email: data.email || '',
    baseAmount: base,
    gstPercent,
    gstAmount,
    amount: total,
    purpose: data.purpose,
    serviceCategory: data.serviceCategory,
    notes: data.notes || '',
    telecallerId: telecaller.uid,
    telecallerName: telecaller.name,
    status: PAYMENT_STATUS.PENDING,
    createdAt: now,
    updatedAt: now,
    transactionId: null,
    paymentTime: null,
    upiReference: null,
    razorpayLinkId: null,
    paymentLink: null,
    qrDataUrl: null,
    upiString: null,
  };

  const frontendUrl = (data.publicUrl || process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
  payment.paymentLink = `${frontendUrl}/pay/${paymentId}`;

  const razorpay = getRazorpay();
  if (razorpay) {
    try {
      const link = await razorpay.paymentLink.create({
        amount: payment.amount * 100,
        currency: 'INR',
        description: `${payment.purpose} - ${paymentId}`,
        customer: {
          name: payment.clientName,
          contact: payment.mobileNumber,
          email: payment.email || undefined,
        },
        notify: { sms: false, email: false },
        reminder_enable: false,
        callback_url: `${frontendUrl}/payment/success`,
        callback_method: 'get',
        reference_id: paymentId,
      });
      payment.razorpayLinkId = link.id;
      if (link.short_url) {
        payment.paymentLink = link.short_url;
      }
    } catch (err) {
      console.error('Razorpay link creation failed:', err.message);
    }
  }

  const { upiString, qrDataUrl } = await generateUpiQR(payment);
  payment.upiString = upiString;
  payment.qrDataUrl = qrDataUrl;

  const collection = getCollection();
  if (collection) {
    await collection.doc(paymentId).set(payment);
  } else {
    demoPayments.unshift(payment);
  }

  return payment;
}

async function getPayment(paymentId) {
  const collection = getCollection();
  if (collection) {
    const doc = await collection.doc(paymentId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  }
  return demoPayments.find((p) => p.paymentId === paymentId) || null;
}

async function updatePaymentStatus(paymentId, updates) {
  const collection = getCollection();
  const data = { ...updates, updatedAt: new Date().toISOString() };

  if (collection) {
    await collection.doc(paymentId).update(data);
    const doc = await collection.doc(paymentId).get();
    return { id: doc.id, ...doc.data() };
  }

  const idx = demoPayments.findIndex((p) => p.paymentId === paymentId);
  if (idx === -1) return null;
  demoPayments[idx] = { ...demoPayments[idx], ...data };
  return demoPayments[idx];
}

async function markPaymentPaid(paymentId, transactionData) {
  const payment = await updatePaymentStatus(paymentId, {
    status: PAYMENT_STATUS.PAID,
    transactionId: transactionData.transactionId,
    paymentTime: transactionData.paymentTime || new Date().toISOString(),
    upiReference: transactionData.upiReference || null,
    amount: transactionData.amount,
  });

  if (payment) {
    await notifyPaymentSuccess(payment);
  }
  return payment;
}

async function queryPayments(filters = {}, user = null) {
  const collection = getCollection();
  let payments = [];

  if (collection) {
    let query = collection.orderBy('createdAt', 'desc');

    if (user?.role === 'telecaller') {
      query = collection.where('telecallerId', '==', user.uid).orderBy('createdAt', 'desc');
    }

    const snapshot = await query.limit(500).get();
    payments = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } else {
    payments = [...demoPayments];
    if (user?.role === 'telecaller') {
      payments = payments.filter((p) => p.telecallerId === user.uid);
    }
  }

  return applyFilters(payments, filters);
}

function applyFilters(payments, filters) {
  let result = [...payments];

  if (filters.status) {
    result = result.filter((p) => p.status === filters.status);
  }
  if (filters.telecaller) {
    result = result.filter((p) =>
      p.telecallerName?.toLowerCase().includes(filters.telecaller.toLowerCase())
    );
  }
  if (filters.service) {
    result = result.filter((p) => p.serviceCategory === filters.service);
  }
  if (filters.minAmount) {
    result = result.filter((p) => p.amount >= Number(filters.minAmount));
  }
  if (filters.maxAmount) {
    result = result.filter((p) => p.amount <= Number(filters.maxAmount));
  }
  if (filters.dateFrom) {
    result = result.filter((p) => p.createdAt >= filters.dateFrom);
  }
  if (filters.dateTo) {
    result = result.filter((p) => p.createdAt <= filters.dateTo + 'T23:59:59');
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.clientName?.toLowerCase().includes(q) ||
        p.mobileNumber?.includes(q) ||
        p.paymentId?.toLowerCase().includes(q) ||
        p.transactionId?.toLowerCase().includes(q)
    );
  }

  return result;
}

async function getDashboardStats(user = null) {
  const payments = await queryPayments({}, user);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const todayPayments = payments.filter((p) => p.createdAt >= todayStart);
  const monthPayments = payments.filter((p) => p.createdAt >= monthStart);
  const paidPayments = payments.filter((p) => p.status === PAYMENT_STATUS.PAID);

  const todayCollection = todayPayments
    .filter((p) => p.status === PAYMENT_STATUS.PAID)
    .reduce((sum, p) => sum + p.amount, 0);

  const todayPending = todayPayments
    .filter((p) => p.status === PAYMENT_STATUS.PENDING)
    .reduce((sum, p) => sum + p.amount, 0);

  const monthCollection = monthPayments
    .filter((p) => p.status === PAYMENT_STATUS.PAID)
    .reduce((sum, p) => sum + p.amount, 0);

  const telecallerStats = {};
  paidPayments.forEach((p) => {
    const name = p.telecallerName || 'Unknown';
    telecallerStats[name] = (telecallerStats[name] || 0) + p.amount;
  });

  const topTelecaller = Object.entries(telecallerStats).sort((a, b) => b[1] - a[1])[0];

  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayTotal = paidPayments
      .filter((p) => p.paymentTime?.startsWith(dateStr) || p.createdAt.startsWith(dateStr))
      .reduce((sum, p) => sum + p.amount, 0);
    last7Days.push({ date: dateStr, amount: dayTotal });
  }

  return {
    totalRequests: payments.length,
    paidRequests: payments.filter((p) => p.status === PAYMENT_STATUS.PAID).length,
    pendingRequests: payments.filter((p) => p.status === PAYMENT_STATUS.PENDING).length,
    todayCollection,
    todayPending,
    monthCollection,
    successfulPayments: payments.filter((p) => p.status === PAYMENT_STATUS.PAID).length,
    failedPayments: payments.filter((p) => p.status === PAYMENT_STATUS.FAILED).length,
    pendingPayments: payments.filter((p) => p.status === PAYMENT_STATUS.PENDING).length,
    topTelecaller: topTelecaller ? { name: topTelecaller[0], amount: topTelecaller[1] } : null,
    recentTransactions: payments.slice(0, 10),
    collectionGraph: last7Days,
  };
}

module.exports = {
  createPaymentRequest,
  getPayment,
  updatePaymentStatus,
  markPaymentPaid,
  queryPayments,
  getDashboardStats,
};