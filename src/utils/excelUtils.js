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

/* ── Import Students from Excel ────────────────────── */
export function importStudentsFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const raw = XLSX.utils.sheet_to_json(ws)

        if (!raw.length) {
          reject(new Error('Excel file is empty'))
          return
        }

        const students = raw.map((row, i) => {
          const name = row['Name'] || row['name'] || ''
          const roll = row['Roll Number'] || row['roll_number'] || ''

          if (!name || !roll) {
            throw new Error(`Row ${i + 2}: Name and Roll Number are required`)
          }

          return {
            id: `imported_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 5)}`,
            name: String(name).trim(),
            roll_number: String(roll).trim(),
            department: String(row['Department'] || row['department'] || 'B.Com').trim(),
            year: String(row['Year'] || row['year'] || '1'),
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
