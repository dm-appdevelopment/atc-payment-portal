import { COMPANY_NAME } from './constants';

export function getPaymentPageUrl(payment) {
  if (payment.paymentLink?.startsWith('http')) {
    return payment.paymentLink;
  }
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/pay/${payment.paymentId}`;
}

export function buildWhatsAppMessage(payment) {
  const payUrl = getPaymentPageUrl(payment);
  const upiLink = payment.upiString || '';

  const amountBlock = payment.gstAmount
    ? `Base Amount: ₹${payment.baseAmount.toLocaleString('en-IN')}
GST (18%): ₹${payment.gstAmount.toLocaleString('en-IN')}
*Total Payable: ₹${payment.amount.toLocaleString('en-IN')}*`
    : `*Amount: ₹${payment.amount.toLocaleString('en-IN')}*`;

  let message = `Hello *${payment.clientName}*,

Please complete your payment.

${amountBlock}

*Purpose:* ${payment.purpose}

👇 *Click to Pay (Link + QR):*
${payUrl}`;

  if (upiLink) {
    message += `

📱 *Direct UPI Pay:*
${upiLink}`;
  }

  message += `

*Payment ID:* ${payment.paymentId}

_Link par click karein → QR scan karein ya Pay Now dabayein_

Thank you,
*${COMPANY_NAME}*`;

  return message;
}

export function downloadQrImage(payment) {
  if (!payment.qrDataUrl) return false;

  const link = document.createElement('a');
  link.href = payment.qrDataUrl;
  link.download = `Payment-QR-${payment.paymentId}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function openWhatsApp(phone, message) {
  const cleanPhone = phone.replace(/\D/g, '');
  const formattedPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
  const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}

export async function sharePaymentOnWhatsApp(phone, payment) {
  const message = buildWhatsAppMessage(payment);

  if (navigator.share) {
    try {
      if (payment.qrDataUrl) {
        const res = await fetch(payment.qrDataUrl);
        const blob = await res.blob();
        const file = new File([blob], `QR-${payment.paymentId}.png`, { type: 'image/png' });

        if (navigator.canShare?.({ files: [file], text: message })) {
          await navigator.share({
            text: message,
            files: [file],
            title: `Payment - ${payment.clientName}`,
          });
          return;
        }
      }

      await navigator.share({ text: message, title: `Payment - ${payment.clientName}` });
      return;
    } catch (err) {
      if (err.name === 'AbortError') return;
    }
  }

  if (payment.qrDataUrl) {
    downloadQrImage(payment);
  }

  openWhatsApp(phone, message);
}

export function shareReceiptOnWhatsApp(phone, payment) {
  const message = `Dear ${payment.clientName},

Your payment receipt is ready.

Amount: ₹${payment.amount.toLocaleString('en-IN')}
Payment ID: ${payment.paymentId}
Transaction ID: ${payment.transactionId || 'N/A'}
Status: ${payment.status}

Thank you for choosing ${COMPANY_NAME}.`;

  openWhatsApp(phone, message);
}