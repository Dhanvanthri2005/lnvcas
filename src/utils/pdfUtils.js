/**
 * pdfUtils.js — jsPDF + autoTable PDF export with LNV CAS college branding.
 */
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const COLLEGE_NAME = 'Lakshmi Narayanan Visalakshi College of Arts and Science'
const SHORT_NAME = 'LNV CAS'
const PRIMARY = [30, 58, 138]   // #1E3A8A
const SECONDARY = [124, 58, 237] // #7C3AED
const ACCENT = [6, 182, 212]    // #06B6D4

const fmt = (n) => 'Rs. ' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n || 0)

function addHeader(doc, title) {
  const pageWidth = doc.internal.pageSize.getWidth()

  // Header background
  doc.setFillColor(...PRIMARY)
  doc.rect(0, 0, pageWidth, 36, 'F')

  // Accent line
  doc.setFillColor(...SECONDARY)
  doc.rect(0, 36, pageWidth, 2, 'F')

  // College name
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text(COLLEGE_NAME, pageWidth / 2, 12, { align: 'center' })

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Arts & Science College · Administration System', pageWidth / 2, 20, { align: 'center' })

  // Report title
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text(title, pageWidth / 2, 30, { align: 'center' })

  // Date
  doc.setTextColor(...PRIMARY)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`, 14, 46)
}

function addFooter(doc) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const pageCount = doc.internal.getNumberOfPages()

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFillColor(...PRIMARY)
    doc.rect(0, pageHeight - 10, pageWidth, 10, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.text(`${SHORT_NAME} · Confidential`, 14, pageHeight - 3)
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 14, pageHeight - 3, { align: 'right' })
  }
}

export function exportToPDF(reportType, data) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const startY = 52

  const tableStyles = {
    headStyles: {
      fillColor: PRIMARY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    alternateRowStyles: { fillColor: [245, 247, 255] },
    bodyStyles: { fontSize: 8, textColor: [30, 30, 50] },
    margin: { left: 14, right: 14 },
    startY,
  }

  switch (reportType) {
    case 'dept-students': {
      addHeader(doc, 'Department-wise Student Report')
      autoTable(doc, {
        ...tableStyles,
        head: [['Department', 'Total Students', 'Year 1', 'Year 2', 'Year 3']],
        body: data.map(r => [r.department, r.count, r.year1, r.year2, r.year3]),
        foot: [['TOTAL', data.reduce((s, r) => s + r.count, 0), data.reduce((s, r) => s + r.year1, 0), data.reduce((s, r) => s + r.year2, 0), data.reduce((s, r) => s + r.year3, 0)]],
        footStyles: { fillColor: SECONDARY, textColor: [255, 255, 255], fontStyle: 'bold' },
      })
      break
    }

    case 'fee-collection': {
      addHeader(doc, 'Fee Collection Report')
      autoTable(doc, {
        ...tableStyles,
        head: [['Name', 'Roll No.', 'Department', 'Year', 'Total Fee', 'Paid', 'Pending', 'Status']],
        body: data.map(r => [r.name, r.roll_number, r.department, r.year, fmt(r.total_fee), fmt(r.paid_amount), fmt(r.pending_amount), r.payment_status.toUpperCase()]),
        foot: [['TOTAL', '', '', '',
          fmt(data.reduce((s, r) => s + r.total_fee, 0)),
          fmt(data.reduce((s, r) => s + r.paid_amount, 0)),
          fmt(data.reduce((s, r) => s + r.pending_amount, 0)),
          '',
        ]],
        footStyles: { fillColor: [5, 150, 105], textColor: [255, 255, 255], fontStyle: 'bold' },
      })
      break
    }

    case 'pending-fee': {
      addHeader(doc, 'Pending Fee Report')
      autoTable(doc, {
        ...tableStyles,
        head: [['Name', 'Roll No.', 'Department', 'Year', 'Phone', 'Pending Amount', 'Status']],
        body: data.map(r => [r.name, r.roll_number, r.department, r.year, r.phone, fmt(r.pending_amount), r.payment_status.toUpperCase()]),
        foot: [['TOTAL PENDING', '', '', '', '', fmt(data.reduce((s, r) => s + r.pending_amount, 0)), '']],
        footStyles: { fillColor: [220, 38, 38], textColor: [255, 255, 255], fontStyle: 'bold' },
      })
      break
    }

    case 'student-summary':
    default: {
      addHeader(doc, 'Student Summary Report')
      autoTable(doc, {
        ...tableStyles,
        head: [['Name', 'Roll No.', 'Department', 'Year', 'Phone', 'Email', 'Fee Status']],
        body: data.map(r => [r.name, r.roll_number, r.department, r.year, r.phone, r.email, r.fee_status?.toUpperCase() || 'PENDING']),
      })
      break
    }
  }

  addFooter(doc)
  doc.save(`LNV_CAS_${reportType}_${new Date().toISOString().slice(0, 10)}.pdf`)
}

/* ─── Single Payment Receipt PDF ────────────────────── */
export async function exportReceiptToPDF({ payment, feeCategory, student }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' })
  const pageWidth = doc.internal.pageSize.getWidth()

  let logoImg = null;
  try {
    logoImg = new Image();
    logoImg.src = '/6e101ed7-814a-4ddb-9ece-4da24a796e61.jfif';
    await new Promise((resolve, reject) => {
      logoImg.onload = resolve;
      logoImg.onerror = reject;
    });
  } catch (err) {
    console.error('Failed to load logo', err);
  }

  // Header
  doc.setFillColor(...PRIMARY)
  doc.rect(0, 0, pageWidth, 28, 'F')
  doc.setFillColor(...SECONDARY)
  doc.rect(0, 28, pageWidth, 1.5, 'F')

  if (logoImg) {
    try {
      doc.setGState(new doc.GState({ opacity: 0.08 }));
      const pageHeight = doc.internal.pageSize.getHeight();
      const wmSize = 100;
      doc.addImage(logoImg, 'JPEG', (pageWidth - wmSize) / 2, (pageHeight - wmSize) / 2, wmSize, wmSize);
      doc.setGState(new doc.GState({ opacity: 1.0 }));
    } catch(e) {}
    // Add logo to the left side
    doc.addImage(logoImg, 'JPEG', 8, 5, 18, 18);
  }

  const receiptStartX = (pageWidth + 18) / 2;
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('Lakshmi Narayanan Visalakshi', receiptStartX, 8, { align: 'center' })
  doc.text('College of Arts and Science', receiptStartX, 14, { align: 'center' })
  doc.setFontSize(7)
  doc.setFont('helvetica', 'normal')
  doc.text('Administration System · Official Fee Receipt', receiptStartX, 20, { align: 'center' })

  // Receipt number
  doc.setFillColor(6, 182, 212, 0.1)
  doc.setTextColor(...PRIMARY)
  doc.setFontSize(7)
  doc.text('RECEIPT:', 10, 36)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text(payment.receipt_number || '—', 30, 36)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.text(`Date: ${new Date(payment.payment_date || payment.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`, pageWidth - 10, 36, { align: 'right' })

  // Student + Fee details
  doc.setDrawColor(...PRIMARY)
  autoTable(doc, {
    startY: 42,
    margin: { left: 10, right: 10 },
    head: [['STUDENT DETAILS', '']],
    body: [
      ['Name', student.name],
      ['Roll Number', student.roll_number],
      ['Department', student.department],
      ['Year', `Year ${student.year}`],
    ],
    headStyles: { fillColor: PRIMARY, textColor: [255, 255, 255], fontSize: 7, fontStyle: 'bold' },
    bodyStyles: { fontSize: 7 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 35 } },
    alternateRowStyles: { fillColor: [245, 247, 255] },
  })

  const afterStudentY = doc.lastAutoTable.finalY + 4

  autoTable(doc, {
    startY: afterStudentY,
    margin: { left: 10, right: 10 },
    head: [['FEE DETAILS', '']],
    body: [
      ['Fee Category', feeCategory.category_label],
      ['Academic Year', feeCategory.academic_year || '—'],
      ['Semester', feeCategory.semester ? `Semester ${feeCategory.semester}` : 'N/A'],
      ['Payment Mode', payment.payment_mode],
      ['Transaction Ref.', payment.transaction_ref || 'N/A'],
      ['Remarks', payment.remarks || 'N/A'],
    ],
    headStyles: { fillColor: SECONDARY, textColor: [255, 255, 255], fontSize: 7, fontStyle: 'bold' },
    bodyStyles: { fontSize: 7 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 35 } },
    alternateRowStyles: { fillColor: [248, 245, 255] },
  })

  const afterFeeY = doc.lastAutoTable.finalY + 6

  // Amount box
  doc.setFillColor(30, 58, 138)
  doc.roundedRect(10, afterFeeY, pageWidth - 20, 18, 2, 2, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  const amountLabel = feeCategory.pending_amount > 0 ? 'PARTIALLY PAID AMOUNT' : 'AMOUNT PAID'
  doc.text(amountLabel, pageWidth / 2, afterFeeY + 6, { align: 'center' })
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(fmt(payment.amount), pageWidth / 2, afterFeeY + 14, { align: 'center' })

  // Balance
  const balY = afterFeeY + 24
  doc.setTextColor(...PRIMARY)
  doc.setFontSize(7)
  doc.setFont('helvetica', 'normal')
  doc.text(`Total Fee: ${fmt(feeCategory.total_amount)}   |   Total Paid: ${fmt(feeCategory.paid_amount)}   |   Balance: ${fmt(feeCategory.pending_amount)}`, pageWidth / 2, balY, { align: 'center' })

  // Footer line
  const footY = doc.internal.pageSize.getHeight() - 8
  doc.setFillColor(...PRIMARY)
  doc.rect(0, footY - 2, pageWidth, 10, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(6)
  doc.text('LNV CAS · This is a computer-generated receipt.', pageWidth / 2, footY + 3, { align: 'center' })

  const studentNameSafe = student.name ? student.name.replace(/[^a-zA-Z0-9]/g, '_') : 'Student';
  doc.save(`Receipt_${studentNameSafe}_${payment.receipt_number || 'LNV'}.pdf`);
}

/* ─── Consolidated Bill Receipt PDF ────────────────────── */
export async function exportBillToPDF({ student, fees, paymentInfo }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  
  let logoImg = null;
  try {
    logoImg = new Image();
    logoImg.src = '/6e101ed7-814a-4ddb-9ece-4da24a796e61.jfif';
    await new Promise((resolve, reject) => {
      logoImg.onload = resolve;
      logoImg.onerror = reject;
    });
  } catch (err) {
    console.error('Failed to load logo', err);
  }

  // Header Background
  doc.setFillColor(...PRIMARY);
  doc.rect(0, 0, pageWidth, 45, 'F');
  doc.setFillColor(...SECONDARY);
  doc.rect(0, 45, pageWidth, 2, 'F');

  if (logoImg) {
    try {
      doc.setGState(new doc.GState({ opacity: 0.08 }));
      const pageHeight = doc.internal.pageSize.getHeight();
      const wmSize = 140;
      doc.addImage(logoImg, 'JPEG', (pageWidth - wmSize) / 2, (pageHeight - wmSize) / 2, wmSize, wmSize);
      doc.setGState(new doc.GState({ opacity: 1.0 }));
    } catch(e) {}
    doc.addImage(logoImg, 'JPEG', 12, 8, 26, 26);
  }

  const textStartX = (pageWidth + 26) / 2;
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(COLLEGE_NAME, textStartX, 15, { align: 'center' });
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('LMS garden, Chettipalayam Rd, Podanur, Malumichampatti, Tamil Nadu 641201', textStartX, 21, { align: 'center' });
  doc.text('Ph: +91 9003638532 | Email: info@lnvcas.edu.in | Web: www.lnvcas.edu.in', textStartX, 27, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('FEE PAYMENT RECEIPT', textStartX, 38, { align: 'center' });

  // Receipt Number & Date
  doc.setTextColor(30, 30, 50);
  doc.setFontSize(10);
  const rcptNo = `RCPT-${student.roll_number}-${new Date().getTime().toString().slice(-6)}`;
  doc.text(`Receipt No: ${rcptNo}`, 15, 55);
  doc.text(`Date & Time: ${new Date().toLocaleString('en-IN')}`, pageWidth - 15, 55, { align: 'right' });

  // Student Details
  doc.setDrawColor(...PRIMARY);
  autoTable(doc, {
    startY: 60,
    margin: { left: 15, right: 15 },
    head: [['STUDENT DETAILS', '', '', '']],
    body: [
      ['Student Name:', student.name || '—', 'Roll Number:', student.roll_number || '—'],
      ['Register Number:', student.register_number || '—', 'Department:', student.department || '—'],
      ['Course:', student.course || student.department || '—', 'Year / Sem:', `Year ${student.year || '—'} / ${student.semester || '—'}`],
      ['Academic Year:', student.academic_year || new Date().getFullYear(), 'Category:', student.category || 'General'],
      ['Gender:', student.gender || '—', '', '']
    ],
    headStyles: { fillColor: PRIMARY, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: [30, 30, 50] },
    columnStyles: { 
      0: { fontStyle: 'bold', cellWidth: 40 }, 
      1: { cellWidth: 45 },
      2: { fontStyle: 'bold', cellWidth: 40 }, 
      3: { cellWidth: 45 } 
    },
    theme: 'grid',
    styles: { lineColor: [200, 200, 200], lineWidth: 0.1 }
  });

  // Fee Details
  let totalFee = 0, paidAmount = 0, pendingAmount = 0;
  const feeRows = fees.map(f => {
    totalFee += (f.total_amount || 0);
    paidAmount += (f.paid_amount || 0);
    pendingAmount += (f.pending_amount || 0);
    return [
      f.category_label || f.category || '—',
      fmt(f.total_amount || 0),
      fmt(f.paid_amount || 0),
      fmt(f.pending_amount || 0),
      (f.payment_status || computeStatus(f) || 'PENDING').toUpperCase()
    ];
  });

  // computeStatus helper inline if needed, or assume it's imported? wait, computeStatus is not imported here.
  // Actually I can just derive the status inline for the fee array.
  const computeStatusInline = (f) => {
    if ((f.paid_amount || 0) >= (f.total_amount || 0)) return 'PAID';
    if ((f.pending_amount || 0) > 0 && (f.paid_amount || 0) > 0) return 'PARTIAL';
    return 'PENDING';
  };

  const finalFeeRows = fees.map(f => [
      f.category_label || f.category || '—',
      fmt(f.total_amount || 0),
      fmt(f.paid_amount || 0),
      fmt(f.pending_amount || 0),
      (f.payment_status || computeStatusInline(f)).toUpperCase()
  ]);

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    margin: { left: 15, right: 15 },
    head: [['Fee Category', 'Total Fee', 'Paid / Partial Amount', 'Pending Amount', 'Payment Status']],
    body: finalFeeRows,
    foot: [['TOTAL', fmt(totalFee), fmt(paidAmount), fmt(pendingAmount), paidAmount >= totalFee ? 'PAID' : (paidAmount > 0 ? 'PARTIAL' : 'PENDING')]],
    headStyles: { fillColor: SECONDARY, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9, halign: 'center' },
    footStyles: { fillColor: PRIMARY, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 9 },
    columnStyles: {
      0: { halign: 'left' },
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'center', fontStyle: 'bold' }
    },
    theme: 'grid',
    styles: { lineColor: [200, 200, 200], lineWidth: 0.1 }
  });

  // Payment Information
  const payInfo = paymentInfo || {};
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    margin: { left: 15, right: 15 },
    head: [['PAYMENT INFORMATION', '', '', '']],
    body: [
      ['Payment ID / Trans. ID:', payInfo.transaction_ref || 'N/A', 'Payment Method:', payInfo.payment_mode || 'Cash/Online'],
      ['Payment Date:', payInfo.payment_date ? new Date(payInfo.payment_date).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'), 'Received By:', payInfo.received_by || 'Admin'],
      ['Receipt Number:', rcptNo, '', '']
    ],
    headStyles: { fillColor: PRIMARY, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: [30, 30, 50] },
    columnStyles: { 
      0: { fontStyle: 'bold', cellWidth: 45 }, 
      1: { cellWidth: 40 },
      2: { fontStyle: 'bold', cellWidth: 40 }, 
      3: { cellWidth: 45 } 
    },
    theme: 'grid',
    styles: { lineColor: [200, 200, 200], lineWidth: 0.1 }
  });

  // Footer & Signatures
  const startFooterY = doc.lastAutoTable.finalY + 15;
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('This is a computer-generated receipt. No signature is required.', 15, startFooterY);

  doc.setTextColor(30, 30, 50);
  doc.setFont('helvetica', 'bold');
  doc.text('Authorized Signature', pageWidth - 50, startFooterY + 20, { align: 'center' });
  doc.line(pageWidth - 80, startFooterY + 15, pageWidth - 20, startFooterY + 15);

  doc.setFont('helvetica', 'bold');
  doc.text('College Seal', 50, startFooterY + 20, { align: 'center' });
  doc.setLineDash([2, 2], 0);
  doc.circle(50, startFooterY + 10, 12, 'S');
  doc.setLineDash([], 0);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(...PRIMARY);
  doc.text('Thank you for your payment!', pageWidth / 2, startFooterY + 30, { align: 'center' });

  const studentNameSafe = student.name ? student.name.replace(/[^a-zA-Z0-9]/g, '_') : 'Student';
  doc.save(`Receipt_${studentNameSafe}_${student.roll_number}.pdf`);
}
