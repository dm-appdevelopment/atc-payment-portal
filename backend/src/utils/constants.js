const SERVICE_CATEGORIES = [
  'GST',
  'Income Tax',
  'Company Registration',
  'NGO Registration',
  'Trademark',
  'Digital Marketing',
  'Website Development',
  'Other',
];

const PAYMENT_STATUS = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  EXPIRED: 'Expired',
};

const USER_ROLES = {
  ADMIN: 'admin',
  TELECALLER: 'telecaller',
};

const GST_PERCENT = 18;

module.exports = { SERVICE_CATEGORIES, PAYMENT_STATUS, USER_ROLES, GST_PERCENT };