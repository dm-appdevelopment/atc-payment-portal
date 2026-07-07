import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { IndianRupee } from 'lucide-react';
import axios from 'axios';
import QRDisplay from '../components/QRDisplay';
import { COMPANY_NAME } from '../utils/constants';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export default function PaymentPage() {
  const { paymentId } = useParams();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axios
      .get(`${API_URL}/payments/public/${paymentId}`)
      .then(({ data }) => setPayment(data))
      .catch(() => setError('Payment request not found'))
      .finally(() => setLoading(false));
  }, [paymentId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-danger font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface py-8 px-4">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-white">
            <IndianRupee size={18} />
          </div>
          <span className="font-bold text-primary">{COMPANY_NAME}</span>
        </div>
        <p className="text-sm text-muted">Secure Payment</p>
      </div>

      <QRDisplay payment={payment} />

      {payment.status === 'Paid' && (
        <div className="max-w-lg mx-auto mt-4 bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-success font-semibold">Payment Completed Successfully</p>
        </div>
      )}
    </div>
  );
}