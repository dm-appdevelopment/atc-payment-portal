const ExcelJS = require('exceljs');
const { Parser } = require('json2csv');
const { generateReceiptPDF } = require('./receiptService');

async function exportToExcel(payments) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Payment Records');

  sheet.columns = [
    { header: 'Payment ID', key: 'paymentId', width: 22 },
    { header: 'Client Name', key: 'clientName', width: 25 },
    { header: 'Mobile', key: 'mobileNumber', width: 15 },
    { header: 'Amount', key: 'amount', width: 12 },
    { header: 'Purpose', key: 'purpose', width: 30 },
    { header: 'Service', key: 'serviceCategory', width: 20 },
    { header: 'Telecaller', key: 'telecallerName', width: 20 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Transaction ID', key: 'transactionId', width: 25 },
    { header: 'Date', key: 'createdAt', width: 22 },
  ];

  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  sheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0F172A' },
  };

  payments.forEach((p) => sheet.addRow(p));

  return workbook.xlsx.writeBuffer();
}

function exportToCSV(payments) {
  const fields = [
    'paymentId',
    'clientName',
    'mobileNumber',
    'amount',
    'purpose',
    'serviceCategory',
    'telecallerName',
    'status',
    'transactionId',
    'createdAt',
  ];
  const parser = new Parser({ fields });
  return parser.parse(payments);
}

async function exportToPDF(payments) {
  const { generateReceiptPDF: _ } = require('./receiptService');
  const PDFDocument = require('pdfkit');

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40, layout: 'landscape' });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(16).fillColor('#0F172A').text('ATC Payment Collection Report', { align: 'center' });
    doc
      .fontSize(10)
      .fillColor('#64748B')
      .text(`Generated: ${new Date().toLocaleString('en-IN')}`, { align: 'center' });
    doc.moveDown(1);

    const headers = ['ID', 'Client', 'Amount', 'Status', 'Telecaller', 'Date'];
    const colWidths = [100, 120, 60, 60, 100, 100];
    let x = 40;
    const y = doc.y;

    doc.fontSize(8).font('Helvetica-Bold').fillColor('#0F172A');
    headers.forEach((h, i) => {
      doc.text(h, x, y, { width: colWidths[i] });
      x += colWidths[i];
    });

    doc.moveDown(0.5);
    let rowY = doc.y;

    doc.font('Helvetica').fontSize(7);
    payments.slice(0, 50).forEach((p) => {
      if (rowY > 520) {
        doc.addPage();
        rowY = 40;
      }
      x = 40;
      const row = [
        p.paymentId,
        p.clientName,
        `₹${p.amount}`,
        p.status,
        p.telecallerName,
        new Date(p.createdAt).toLocaleDateString('en-IN'),
      ];
      row.forEach((cell, i) => {
        doc.text(String(cell), x, rowY, { width: colWidths[i] });
        x += colWidths[i];
      });
      rowY += 14;
    });

    doc.end();
  });
}

module.exports = { exportToExcel, exportToCSV, exportToPDF, generateReceiptPDF };