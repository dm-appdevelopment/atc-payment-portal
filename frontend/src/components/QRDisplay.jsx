import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, ExternalLink, Smartphone, Download } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../utils/format';
import { getPaymentPageUrl } from '../utils/whatsapp';
import StatusBadge from './StatusBadge';

export default function QRDisplay({ payment, onWhatsApp, onDownloadQr, showPayButton = true }) {
  const [copied, setCopied] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const payUrl = getPaymentPageUrl(payment);

  const copyLink = () => {
    navigator.clipboard.writeText(payUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyUpiLink = () => {
    if (payment.upiString) {
      navigator.clipboard.writeText(payment.upiString);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    }
  };

  const handlePayNow = () => {
    if (payment.upiString) {
      window.location.href = payment.upiString;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 max-w-lg mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-primary">{payment.clientName}</h2>
        {payment.gstAmount ? (
          <div className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between px-4 text-muted">
              <span>Base Amount</span>
              <span>{formatCurrency(payment.baseAmount)}</span>
            </div>
            <div className="flex justify-between px-4 text-muted">
              <span>GST (18%)</span>
              <span>+ {formatCurrency(payment.gstAmount)}</span>
            </div>
            <p className="text-3xl font-bold text-accent pt-1">{formatCurrency(payment.amount)}</p>
            <p className="text-xs text-muted">Total Payable</p>
          </div>
        ) : (
          <p className="text-3xl font-bold text-accent mt-1">{formatCurrency(payment.amount)}</p>
        )}
        <p className="text-sm text-muted mt-1">{payment.purpose}</p>
        <div className="mt-2"><StatusBadge status={payment.status} /></div>
      </div>

      <div className="flex justify-center mb-4">
        {payment.qrDataUrl ? (
          <img src={payment.qrDataUrl} alt="UPI QR Code" className="w-64 h-64 rounded-lg border-2 border-slate-100" />
        ) : (
          <div className="bg-white p-4 rounded-lg border-2 border-slate-100">
            <QRCodeSVG
              value={payment.upiString || payUrl}
              size={240}
              fgColor="#0F172A"
            />
          </div>
        )}
      </div>

      {showPayButton && payment.upiString && payment.status !== 'Paid' && (
        <button
          onClick={handlePayNow}
          className="w-full mb-4 bg-accent hover:bg-blue-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
        >
          <Smartphone size={20} />
          Pay Now via UPI App
        </button>
      )}

      <div className="space-y-3">
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-muted mb-1">Payment ID</p>
          <p className="text-sm font-mono font-semibold">{payment.paymentId}</p>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
          <p className="text-xs text-muted mb-1">Payment Link (Clickable)</p>
          <a
            href={payUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-accent font-medium break-all hover:underline"
          >
            {payUrl}
          </a>
          <div className="flex gap-1 mt-2">
            <button
              onClick={copyLink}
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-50"
            >
              {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
            <a
              href={payUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-50"
            >
              <ExternalLink size={14} />
              Open
            </a>
          </div>
        </div>

        {payment.upiString && (
          <div className="bg-slate-50 rounded-lg p-3">
            <p className="text-xs text-muted mb-1">UPI Direct Link</p>
            <p className="text-xs text-muted break-all font-mono">{payment.upiString}</p>
            <button
              onClick={copyUpiLink}
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 mt-2 rounded-md bg-white border border-slate-200 hover:bg-slate-50"
            >
              {copiedUpi ? <Check size={14} className="text-success" /> : <Copy size={14} />}
              {copiedUpi ? 'Copied!' : 'Copy UPI Link'}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 mt-5">
        {onWhatsApp && (
          <button
            onClick={onWhatsApp}
            className="w-full bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Send on WhatsApp (Link + QR)
          </button>
        )}

        {onDownloadQr && payment.qrDataUrl && (
          <button
            onClick={onDownloadQr}
            className="w-full bg-white border border-slate-200 hover:bg-slate-50 text-primary font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Download size={18} />
            Download QR Image
          </button>
        )}
      </div>

      {onWhatsApp && (
        <p className="text-[11px] text-muted text-center mt-2">
          WhatsApp message mein clickable link + UPI link jayega. QR image bhi download hogi attach karne ke liye.
        </p>
      )}
    </div>
  );
}