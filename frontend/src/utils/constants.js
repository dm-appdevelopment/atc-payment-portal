export const SERVICE_CATEGORIES = [
  'GST',
  'Income Tax',
  'Company Registration',
  'NGO Registration',
  'Trademark',
  'Digital Marketing',
  'Website Development',
  'Other',
];

export const PAYMENT_STATUS = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  EXPIRED: 'Expired',
};

export const STATUS_COLORS = {
  Pending: 'bg-amber-100 text-amber-700',
  Paid: 'bg-green-100 text-green-700',
  Failed: 'bg-red-100 text-red-700',
  Expired: 'bg-slate-100 text-slate-600',
};

export const COMPANY_NAME = import.meta.env.VITE_COMPANY_NAME || 'Agarwal Taxcon Pvt. Ltd.';

export const GST_PERCENT = 18;

export function calculateAmountWithGst(baseAmount) {
  const base = Math.round(Number(baseAmount) * 100) / 100;
  const gstAmount = Math.round(base * (GST_PERCENT / 100) * 100) / 100;
  const total = Math.round((base + gstAmount) * 100) / 100;
  return { baseAmount: base, gstPercent: GST_PERCENT, gstAmount, amount: total };
}