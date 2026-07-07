const PDFDocument = require('pdfkit');

function generateReceiptPDF(payment) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const companyName = process.env.COMPANY_NAME || 'Agarwal Taxcon Pvt. Ltd.';
    const companyAddress = process.env.COMPANY_ADDRESS || 'Your Company Address';
    const companyGstin = process.env.COMPANY_GSTIN || '';
    const companyPhone = process.env.COMPANY_PHONE || '';
    const companyEmail = process.env.COMPANY_EMAIL || '';

    doc
      .fontSize(22)
      .fillColor('#0F172A')
      .text(companyName, { align: 'center' })
      .moveDown(0.3);

    doc.fontSize(10).fillColor('#64748B').text(companyAddress, { align: 'center' });
    if (companyGstin) doc.text(`GSTIN: ${companyGstin}`, { align: 'center' });
    if (companyPhone) doc.text(`Phone: ${companyPhone}`, { align: 'center' });
    if (companyEmail) doc.text(`Email: ${companyEmail}`, { align: 'center' });

    doc.moveDown(1);
    doc
      .strokeColor('#2563EB')
      .lineWidth(2)
      .moveTo(50, doc.y)
      .lineTo(545, doc.y)
      .stroke();

    doc.moveDown(1);
    doc.fontSize(18).fillColor('#2563EB').text('PAYMENT RECEIPT', { align: 'center' });
    doc.moveDown(1);

    const statusColor =
      payment.status === 'Paid' ? '#22C55E' : payment.status === 'Failed' ? '#EF4444' : '#F59E0B';

    const fields = [
      ['Receipt No.', payment.paymentId],
      ['Transaction ID', payment.transactionId || 'N/A'],
      ['Client Name', payment.clientName],
      ['Mobile', payment.mobileNumber],
    ];

    if (payment.gstAmount) {
      fields.push(
        ['Base Amount', `₹${payment.baseAmount.toLocaleString('en-IN')}`],
        [`GST (${payment.gstPercent}%)`, `₹${payment.gstAmount.toLocaleString('en-IN')}`],
        ['Total Amount', `₹${payment.amount.toLocaleString('en-IN')}`]
      );
    } else {
      fields.push(['Amount', `₹${payment.amount.toLocaleString('en-IN')}`]);
    }

    fields.push(
      ['Purpose', payment.purpose],
      ['Service Category', payment.serviceCategory],
      ['Payment Status', payment.status],
      ['Payment Date', payment.paymentTime || payment.createdAt],
      ['Collected By', payment.telecallerName]
    );

    if (payment.upiReference) {
      fields.push(['UPI Reference', payment.upiReference]);
    }

    doc.fontSize(11).fillColor('#0F172A');
    fields.forEach(([label, value]) => {
      const y = doc.y;
      doc.font('Helvetica-Bold').text(label, 50, y, { width: 180 });
      if (label === 'Payment Status') {
        doc.font('Helvetica-Bold').fillColor(statusColor).text(value, 240, y);
        doc.fillColor('#0F172A');
      } else {
        doc.font('Helvetica').text(String(value), 240, y);
      }
      doc.moveDown(0.6);
    });

    doc.moveDown(2);
    doc
      .fontSize(9)
      .fillColor('#94A3B8')
      .text('This is a computer-generated receipt and does not require a signature.', {
        align: 'center',
      });
    doc.text('Thank you for your business!', { align: 'center' });

    doc.end();
  });
}

module.exports = { generateReceiptPDF };