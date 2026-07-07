import { useState } from 'react';
import { QrCode, RotateCcw } from 'lucide-react';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';
import { SERVICE_CATEGORIES, calculateAmountWithGst } from '../utils/constants';
import { formatCurrency } from '../utils/format';
import QRDisplay from '../components/QRDisplay';
import { sharePaymentOnWhatsApp, downloadQrImage } from '../utils/whatsapp';

const initialForm = {
  clientName: '',
  mobileNumber: '',
  email: '',
  amount: '',
  purpose: '',
  serviceCategory: 'GST',
  notes: '',
};

export default function NewPayment() {
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const gstBreakdown = form.amount
    ? calculateAmountWithGst(form.amount)
    : null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/payments', {
        ...form,
        baseAmount: form.amount,
        publicUrl: window.location.origin,
      });
      setPayment(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate payment');
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsApp = () => {
    sharePaymentOnWhatsApp(payment.mobileNumber, payment);
  };

  const handleDownloadQr = () => {
    downloadQrImage(payment);
  };

  const handleReset = () => {
    setPayment(null);
    setForm(initialForm);
  };

  if (payment) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">Payment Generated</h1>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 text-sm text-accent hover:underline"
          >
            <RotateCcw size={16} />
            New Request
          </button>
        </div>
        <QRDisplay
          payment={payment}
          onWhatsApp={handleWhatsApp}
          onDownloadQr={handleDownloadQr}
          showPayButton={false}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-primary mb-1">New Payment Request</h1>
      <p className="text-muted text-sm mb-6">Fill details and generate QR in seconds</p>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm text-danger">
          {error}
        </div>
      )}

      <form onSubmit={handleGenerate} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Client Name *</label>
            <input
              value={form.clientName}
              onChange={(e) => update('clientName', e.target.value)}
              required
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Mobile Number *</label>
            <input
              value={form.mobileNumber}
              onChange={(e) => update('mobileNumber', e.target.value)}
              required
              pattern="[0-9]{10}"
              placeholder="10-digit number"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Amount (₹) * <span className="text-xs text-muted font-normal">+ 18% GST fixed</span></label>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => update('amount', e.target.value)}
              required
              min="1"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
            {gstBreakdown && (
              <div className="mt-2 bg-blue-50 border border-blue-100 rounded-lg p-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Base Amount</span>
                  <span>{formatCurrency(gstBreakdown.baseAmount)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>GST (18%)</span>
                  <span>+ {formatCurrency(gstBreakdown.gstAmount)}</span>
                </div>
                <div className="flex justify-between font-bold text-primary border-t border-blue-200 pt-1.5">
                  <span>Total Payable</span>
                  <span className="text-accent">{formatCurrency(gstBreakdown.amount)}</span>
                </div>
                <p className="text-[11px] text-muted">QR will be generated for total amount</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Purpose of Payment *</label>
          <input
            value={form.purpose}
            onChange={(e) => update('purpose', e.target.value)}
            required
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Service Category *</label>
          <select
            value={form.serviceCategory}
            onChange={(e) => update('serviceCategory', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent bg-white"
          >
            {SERVICE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Notes</label>
          <textarea
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            rows={2}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 rounded-lg p-4">
          <div>
            <p className="text-xs text-muted">Payment Collected By</p>
            <p className="text-sm font-semibold">{user?.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Date & Time</p>
            <p className="text-sm font-semibold">{new Date().toLocaleString('en-IN')}</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent hover:bg-blue-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          <QrCode size={20} />
          {loading ? 'Generating...' : 'Generate QR'}
        </button>
      </form>
    </div>
  );
}