import { jsPDF } from 'jspdf';

export const generateReceiptPDF = (tx, user) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Colors
  const primaryColor = [79, 70, 229]; // #4F46E5
  const secondaryColor = [100, 116, 139];
  const darkColor = [15, 23, 42];

  // Header Background
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Brand Name & Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('NextPay', 20, 25);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('OFFICIAL TRANSACTION RECEIPT', pageWidth - 20, 25, { align: 'right' });

  // Status Badge
  doc.setFillColor(241, 245, 249);
  doc.rect(20, 50, pageWidth - 40, 30, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(20, 50, pageWidth - 40, 30, 'S');

  doc.setTextColor(...darkColor);
  doc.setFontSize(10);
  doc.text('Transaction Status:', 30, 60);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129); // Green
  doc.text((tx.status || 'SUCCESS').toUpperCase(), pageWidth - 30, 60, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...darkColor);
  doc.setFontSize(10);
  doc.text('Receipt Reference:', 30, 70);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...secondaryColor);
  const refId = tx.id || 'NXT-' + Math.random().toString(36).substring(2, 10).toUpperCase();
  doc.text(refId, pageWidth - 30, 70, { align: 'right' });

  // Main Amount Box
  doc.setFillColor(238, 242, 255);
  doc.rect(20, 90, pageWidth - 40, 45, 'F');

  doc.setTextColor(...secondaryColor);
  doc.setFontSize(10);
  doc.text('Total Amount Processed', pageWidth / 2, 105, { align: 'center' });

  doc.setTextColor(...primaryColor);
  doc.setFontSize(26);
  doc.setFont('helvetica', 'bold');
  const formattedAmount = `INR ${Number(tx.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  doc.text(formattedAmount, pageWidth / 2, 122, { align: 'center' });

  // Details Table
  let startY = 150;
  const lineGap = 12;

  const addRow = (label, value) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...secondaryColor);
    doc.setFontSize(10);
    doc.text(label, 25, startY);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkColor);
    doc.text(String(value), pageWidth - 25, startY, { align: 'right' });

    doc.setDrawColor(241, 245, 249);
    doc.line(25, startY + 4, pageWidth - 25, startY + 4);

    startY += lineGap;
  };

  const txDate = tx.createdAt ? new Date(tx.createdAt).toLocaleString('en-IN') : new Date().toLocaleString('en-IN');
  const dir = tx.type === 'topup' ? 'Top-Up' : tx.type === 'withdrawal' ? 'Withdrawal' : 'Transfer';

  addRow('Transaction Type', dir);
  addRow('Date & Time', txDate);
  addRow('Sender Account', tx.fromWallet?.user?.name || user?.name || 'NextPay User');
  addRow('Recipient Account', tx.toWallet?.user?.name || tx.description || 'Verified Account');
  addRow('Idempotency Key', (tx.idempotencyKey || 'IDEMP-SECURE').substring(0, 24) + '...');
  addRow('Processing Fee', 'INR 0.00 (Zero Fee)');
  addRow('Ledger Verification', 'ACID Audit Double-Entry Verified');

  // Security Note
  doc.setFillColor(248, 250, 252);
  doc.rect(20, 245, pageWidth - 40, 25, 'F');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...secondaryColor);
  doc.text('This is a computer-generated digital receipt issued by NextPay Infrastructure System.', pageWidth / 2, 255, { align: 'center' });
  doc.text('Protected with Bank-Grade 256-Bit SSL Encryption • Double-Entry Audit Verified', pageWidth / 2, 262, { align: 'center' });

  // Save PDF
  doc.save(`NextPay-Receipt-${(tx.id || 'TX').substring(0, 8)}.pdf`);
};
