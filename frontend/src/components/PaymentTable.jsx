import StatusBadge from './StatusBadge';
import { formatCurrency, formatDate } from '../utils/format';
import { Download, MessageCircle } from 'lucide-react';
import { shareReceiptOnWhatsApp } from '../utils/whatsapp';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export default function PaymentTable({ payments, showTelecaller = true }) {
  const downloadReceipt = (paymentId) => {
    window.open(`${API_URL}/reports/receipt/${paymentId}`, '_blank');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left">
              <th className="px-4 py-3 font-semibold text-muted">Client</th>
              <th className="px-4 py-3 font-semibold text-muted">Mobile</th>
              <th className="px-4 py-3 font-semibold text-muted">Amount</th>
              <th className="px-4 py-3 font-semibold text-muted">Purpose</th>
              {showTelecaller && <th className="px-4 py-3 font-semibold text-muted">Telecaller</th>}
              <th className="px-4 py-3 font-semibold text-muted">Status</th>
              <th className="px-4 py-3 font-semibold text-muted">Date</th>
              <th className="px-4 py-3 font-semibold text-muted">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan={showTelecaller ? 8 : 7} className="px-4 py-8 text-center text-muted">
                  No payments found
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.paymentId} className="border-t border-slate-50 hover:bg-slate-50/50">
                  <td className="px-4 py-3 font-medium">{p.clientName}</td>
                  <td className="px-4 py-3 text-muted">{p.mobileNumber}</td>
                  <td className="px-4 py-3 font-semibold">{formatCurrency(p.amount)}</td>
                  <td className="px-4 py-3 text-muted max-w-[200px] truncate">{p.purpose}</td>
                  {showTelecaller && <td className="px-4 py-3 text-muted">{p.telecallerName}</td>}
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {p.status === 'Paid' && (
                        <>
                          <button
                            onClick={() => downloadReceipt(p.paymentId)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-muted"
                            title="Download Receipt"
                          >
                            <Download size={16} />
                          </button>
                          <button
                            onClick={() => shareReceiptOnWhatsApp(p.mobileNumber, p)}
                            className="p-1.5 rounded-lg hover:bg-green-50 text-success"
                            title="Share on WhatsApp"
                          >
                            <MessageCircle size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}