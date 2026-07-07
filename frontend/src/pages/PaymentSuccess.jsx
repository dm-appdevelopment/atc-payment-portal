import { CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COMPANY_NAME } from '../utils/constants';

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-surface">
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-success" />
        </div>
        <h1 className="text-2xl font-bold text-primary mb-2">Payment Successful</h1>
        <p className="text-muted mb-6">
          Thank you for your payment to {COMPANY_NAME}. Your receipt will be shared shortly.
        </p>
        <Link
          to="/login"
          className="inline-block bg-accent text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700"
        >
          Go to Portal
        </Link>
      </div>
    </div>
  );
}