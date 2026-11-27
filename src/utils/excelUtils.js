/**
 * excelUtils.js — SheetJS Excel import/export utilities.
 */
import * as XLSX from 'xlsx'

/* ── Export Students ───────────────────────────────── */
export function exportStudentsToExcel(students, fees = []) {
  const getFee = (id) => fees.find(f => f.student_id === id || f.id === id)

  const rows = students.map(s => {
    const fee = getFee(s.id || s.student_id)
    return {
      'Name': s.name,
      'Roll Number': s.roll_number,
      'Department': s.department,
      'Year': s.year,
      'Phone': s.phone || '',
      'Email': s.email || '',
      'Address': s.address || '',
      'Total Fee (₹)': fee?.total_fee || 0,
      'Paid (₹)': fee?.paid_amount || 0,
      'Pending (₹)': fee?.pending_amount || 0,
      'Fee Status': fee?.payment_status || 'pending',
      'Enrolled On': s.created_at ? new Date(s.created_at).toLocaleDateString('en-IN') : '',
    }
  })

  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()

  // Column widths
  ws['!cols'] = [
    { wch: 24 }, { wch: 14 }, { wch: 26 }, { wch: 6 },
    { wch: 14 }, { wch: 28 }, { wch: 30 },
    { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 14 },
  ]

  XLSX.utils.book_append_sheet(wb, ws, 'Students')
  XLSX.writeFile(wb, `LNV_CAS_Students_${new Date().toISOString().slice(0, 10)}.xlsx`)
}

/* ── Export Fees ───────────────────────────────────── */
export function exportFeesToExcel(enriched) {
  const rows = enriched.map(({ student, fee }) => ({
    'Name': student.name,
    'Roll Number': student.roll_number,
    'Department': student.department,
    'Year': student.year,
    'Phone': student.phone || '',
    'Total Fee (₹)': fee?.total_fee || 0,
    'Paid (₹)': fee?.paid_amount || 0,
    'Pending (₹)': fee?.pending_amount || 0,
    'Payment Status': fee?.payment_status || 'pending',
    'Last Payment Date': fee?.payment_date ? new Date(fee.payment_date).toLocaleDateString('en-IN') : '',
  }))

  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  ws['!cols'] = [
    { wch: 24 }, { wch: 14 }, { wch: 26 }, { wch: 6 },
    { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 18 },
  ]
  XLSX.utils.book_append_sheet(wb, ws, 'Fee Report')
  XLSX.writeFile(wb, `LNV_CAS_Fee_Report_${new Date().toISOString().slice(0, 10)}.xlsx`)
}

/* ── Import Students & Fees from Excel ─────────────── */
export function importStudentsFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' })
        const sheetName = wb.SheetNames[0]
        const ws = wb.Sheets[sheetName]
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 })

        if (!rows || !rows.length) {
          reject(new Error('Excel file is empty'))
          return
        }

        // Check if this is the college fees format (e.g., 'II B.COM CA FEES' / REG NO / SEM FEE)
        let headerRowIdx = -1
        for (let i = 0; i < Math.min(10, rows.length); i++) {
          const rowStr = JSON.stringify(rows[i] || '').toUpperCase()
          if (rowStr.includes('REG NO') || rowStr.includes('ROLL NUMBER') || rowStr.includes('SEM FEE')) {
            headerRowIdx = i
            break
          }
        }

        // If it's the detailed college fee schedule format:
        if (headerRowIdx !== -1 && JSON.stringify(rows[headerRowIdx]).toUpperCase().includes('SEM FEE')) {
          const header = rows[headerRowIdx].map(c => String(c || '').trim().toUpperCase())
          const regIdx = header.findIndex(h => h.includes('REG') || h.includes('ROLL'))
          const nameIdx = header.findIndex(h => h.includes('NAME'))
          const semFeeIdx = header.findIndex(h => h.includes('SEM FEE'))
          const p1Idx = header.findIndex(h => h === 'PAY 1')
          const d1Idx = p1Idx !== -1 ? p1Idx + 1 : -1
          const p2Idx = header.findIndex(h => h === 'PAY 2')
          const d2Idx = p2Idx !== -1 ? p2Idx + 1 : -1
          const p3Idx = header.findIndex(h => h === 'PAY 3')
          const d3Idx = p3Idx !== -1 ? p3Idx + 1 : -1
          const p4Idx = header.findIndex(h => h === 'PAY 4')
          const d4Idx = p4Idx !== -1 ? p4Idx + 1 : -1
          const totalPaidIdx = header.findIndex(h => h.includes('TOTAL PAID'))
          const balIdx = header.findIndex(h => h.includes('BALANCE'))
          const busFixedIdx = header.findIndex(h => h.includes('BUS FEE FIXED'))
          const busPaidIdx = header.findIndex(h => h.includes('BUS FEE PAID'))
          const typeIdx = header.findIndex(h => h.includes('HOSTELLER') || h.includes('DAY SCHOLAR'))
          const privTransIdx = header.findIndex(h => h.includes('PRIVATE TRANSPORT'))
          const contactIdx = header.findIndex(h => h.includes('CONTACT') || h.includes('PHONE'))
          const examFeeIdx = header.findIndex(h => h === 'EXAM FEES' || h.includes('EXAM FEE'))
          const arrearIdx = header.findIndex(h => h.includes('ARREAR'))
          const examPaidIdx = header.findIndex(h => h === 'PAID')
          const examDateIdx = examPaidIdx !== -1 ? examPaidIdx + 1 : -1
          const attIdx = header.findIndex(h => h.includes('ATTENDANCE'))

          const parseNum = (val) => {
            if (val === null || val === undefined || val === '' || val === '_' || (typeof val === 'string' && isNaN(Number(val)))) return 0
            return Number(val) || 0
          }

          const parseInst = (amt, dateBill) => {
            const amount = parseNum(amt)
            if (amount <= 0) return null
            const str = String(dateBill || '').trim()
            const parts = str.split('/')
            return {
              id: 'pay_' + Math.random().toString(36).substr(2, 8),
              amount,
              payment_mode: parts[1] ? 'Cash / Bill' : 'Cash',
              receipt_number: parts[1] || undefined,
              date: parts[0] || undefined,
              payment_date: parts[0] || new Date().toISOString().slice(0, 10),
            }
          }

          const students = []
          const feeCategories = []

          // Detect department and year from sheet name or top rows
          const metaStr = (sheetName + ' ' + (rows[0] ? rows[0].join(' ') : '')).toUpperCase()
          const dept = metaStr.includes('CA') ? 'B.Com CA' : (metaStr.includes('COM') ? 'B.Com' : (metaStr.includes('BCA') ? 'BCA' : 'B.Sc Computer Science'))
          const year = metaStr.includes('III') ? '3' : (metaStr.includes('II') ? '2' : '1')

          for (let i = headerRowIdx + 1; i < rows.length; i++) {
            const r = rows[i]
            if (!r || !r[regIdx] || isNaN(parseInt(r[0]))) continue

            const rollNumber = String(r[regIdx]).trim()
            const name = String(r[nameIdx] || '').trim()
            const rawSemFee = r[semFeeIdx]
            const isLongAbsent = typeof rawSemFee === 'string' && rawSemFee.toUpperCase().includes('LONG ABSENT')
            const studentId = 'std_' + rollNumber.toLowerCase().replace(/[^a-z0-9]/g, '')

            const phone = contactIdx !== -1 && r[contactIdx] && r[contactIdx] !== '_' ? String(r[contactIdx]).trim() : ''
            const type = typeIdx !== -1 && r[typeIdx] && r[typeIdx] !== '_' ? String(r[typeIdx]).trim() : (isLongAbsent ? 'Long Absent' : 'Day Scholar')
            const priv = privTransIdx !== -1 && String(r[privTransIdx]).trim().toUpperCase() === 'YES'
            const emailName = name.toLowerCase().replace(/[^a-z0-9]/g, '')

            students.push({
              id: studentId,
              name,
              roll_number: rollNumber,
              department: dept,
              year,
              phone,
              email: emailName ? `${emailName}@lnvcas.edu.in` : '',
              address: `${type}${priv ? ' (Private Transport)' : ''}`,
              photo_url: '',
              created_at: new Date().toISOString(),
              status: isLongAbsent ? 'Long Absent' : 'Active',
            })

            if (isLongAbsent) continue

            // Semester Fee
            const semTotal = parseNum(rawSemFee)
            const semPaid = totalPaidIdx !== -1 ? parseNum(r[totalPaidIdx]) : 0
            const semBal = balIdx !== -1 ? parseNum(r[balIdx]) : Math.max(0, semTotal - semPaid)
            const history = []

            if (p1Idx !== -1) { const p = parseInst(r[p1Idx], r[d1Idx]); if (p) history.push(p) }
            if (p2Idx !== -1) { const p = parseInst(r[p2Idx], r[d2Idx]); if (p) history.push(p) }
            if (p3Idx !== -1) { const p = parseInst(r[p3Idx], r[d3Idx]); if (p) history.push(p) }
            if (p4Idx !== -1) { const p = parseInst(r[p4Idx], r[d4Idx]); if (p) history.push(p) }

            feeCategories.push({
              id: 'fee_sem_' + studentId,
              student_id: studentId,
              category: 'semester',
              category_label: 'Semester Fees',
              total_amount: semTotal,
              paid_amount: semPaid,
              pending_amount: semBal,
              payment_status: semBal === 0 && semPaid > 0 ? 'paid' : (semPaid > 0 ? 'partial' : 'pending'),
              due_date: '2026-10-31',
              academic_year: '2026-27',
              semester: year === '2' ? '3' : '1',
              payment_history: history,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })

            // Bus Fee
            if (busFixedIdx !== -1 || busPaidIdx !== -1) {
              const busFixed = busFixedIdx !== -1 ? parseNum(r[busFixedIdx]) : 0
              const busPaid = busPaidIdx !== -1 ? parseNum(r[busPaidIdx]) : 0
              if (busFixed > 0 || busPaid > 0) {
                const busBal = Math.max(0, busFixed - busPaid)
                feeCategories.push({
                  id: 'fee_bus_' + studentId,
                  student_id: studentId,
                  category: 'bus',
                  category_label: 'Bus Fees',
                  total_amount: busFixed,
                  paid_amount: busPaid,
                  pending_amount: busBal,
                  payment_status: busBal === 0 ? 'paid' : (busPaid > 0 ? 'partial' : 'pending'),
                  due_date: '2026-10-31',
                  academic_year: '2026-27',
                  semester: year === '2' ? '3' : '1',
                  payment_history: busPaid > 0 ? [{ id: 'pay_bus_' + studentId, amount: busPaid, payment_mode: 'Cash', payment_date: '2026-09-15' }] : [],
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                })
              }
            }

            // Exam Fee
            if (examFeeIdx !== -1 || examPaidIdx !== -1) {
              const examFee = examFeeIdx !== -1 ? parseNum(r[examFeeIdx]) : 0
              const examPaid = examPaidIdx !== -1 ? parseNum(r[examPaidIdx]) : 0
              if (examFee > 0 || examPaid > 0) {
                const examTotal = Math.max(examFee, examPaid)
                const examBal = Math.max(0, examTotal - examPaid)
                feeCategories.push({
                  id: 'fee_exam_' + studentId,
                  student_id: studentId,
                  category: 'exam',
                  category_label: 'Exam Fees',
                  total_amount: examTotal,
                  paid_amount: examPaid,
                  pending_amount: examBal,
                  payment_status: examBal === 0 ? 'paid' : (examPaid > 0 ? 'partial' : 'pending'),
                  due_date: '2026-10-31',
                  academic_year: '2026-27',
                  semester: year === '2' ? '3' : '1',
                  notes: arrearIdx !== -1 && r[arrearIdx] ? 'Arrear: ' + r[arrearIdx] : '',
                  payment_history: examPaid > 0 ? [{
                    id: 'pay_exam_' + studentId,
                    amount: examPaid,
                    payment_mode: 'Cash',
                    date: examDateIdx !== -1 && r[examDateIdx] ? String(r[examDateIdx]) : undefined,
                    payment_date: examDateIdx !== -1 && r[examDateIdx] ? String(r[examDateIdx]) : '2026-10-15',
                  }] : [],
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                })
              }
            }

            // Attendance fine
            if (attIdx !== -1 && r[attIdx] && r[attIdx] !== '_' && r[attIdx] !== '') {
              const attVal = r[attIdx]
              const fineAmt = typeof attVal === 'number' ? attVal : 1250
              feeCategories.push({
                id: 'fee_att_' + studentId,
                student_id: studentId,
                category: 'attendance',
                category_label: 'Attendance Fine',
                total_amount: fineAmt,
                paid_amount: fineAmt,
                pending_amount: 0,
                payment_status: 'paid',
                due_date: '2026-10-31',
                academic_year: '2026-27',
                semester: year === '2' ? '3' : '1',
                notes: 'Attendance Note: ' + attVal,
                payment_history: [{ id: 'pay_att_' + studentId, amount: fineAmt, payment_mode: 'Cash', payment_date: '2026-10-20' }],
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              })
            }
          }

          // Return enriched array with feeCategories attached
          students.feeCategories = feeCategories
          resolve(students)
          return
        }

        // Standard student list import fallback
        const raw = XLSX.utils.sheet_to_json(ws)
        if (!raw.length) {
          reject(new Error('Excel file is empty'))
          return
        }

        const students = raw.map((row, i) => {
          const name = row['Name'] || row['name'] || ''
          const roll = row['Roll Number'] || row['roll_number'] || row['REG NO'] || ''

          if (!name || !roll) {
            throw new Error(`Row ${i + 2}: Name and Roll Number are required`)
          }

          return {
            id: `imported_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 5)}`,
            name: String(name).trim(),
            roll_number: String(roll).trim(),
            department: String(row['Department'] || row['department'] || 'B.Com CA').trim(),
            year: String(row['Year'] || row['year'] || '2'),
            phone: String(row['Phone'] || row['phone'] || ''),
            email: String(row['Email'] || row['email'] || ''),
            address: String(row['Address'] || row['address'] || ''),
            photo_url: '',
            created_at: new Date().toISOString(),
          }
        })

        resolve(students)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}
