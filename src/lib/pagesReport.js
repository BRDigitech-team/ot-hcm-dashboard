const NAVY = 'FF002060'
const WHITE = 'FFFFFFFF'
const ZEBRA = 'FFF3F6FB'
const thin = { style: 'thin', color: { argb: 'FFBFBFBF' } }
const BORDER = { top: thin, left: thin, bottom: thin, right: thin }
const solid = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } })

// columns: [{ header, width, bold, sum, numFmt, align: 'left' }]
function addSheet(wb, name, title, subtitle, columns, rows) {
  const align = (c) => c.align || 'center'
  const lastCol = String.fromCharCode(64 + columns.length)

  const ws = wb.addWorksheet(name, {
    views: [{ state: 'frozen', ySplit: 4, showGridLines: false }],
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  ws.columns = columns.map((c) => ({ width: c.width }))

  ws.mergeCells(`A1:${lastCol}1`)
  const t = ws.getCell('A1')
  t.value = title
  t.font = { name: 'Calibri', size: 16, bold: true, color: { argb: WHITE } }
  t.fill = solid(NAVY)
  t.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 }
  ws.getRow(1).height = 32

  ws.mergeCells(`A2:${lastCol}2`)
  const s = ws.getCell('A2')
  s.value = subtitle
  s.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF595959' } }
  s.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 }
  ws.getRow(2).height = 20

  columns.forEach((c, i) => {
    const cell = ws.getRow(4).getCell(i + 1)
    cell.value = c.header
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: WHITE } }
    cell.fill = solid(NAVY)
    cell.border = BORDER
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
  })
  ws.getRow(4).height = 30

  rows.forEach((values, idx) => {
    const r = ws.getRow(5 + idx)
    r.values = values
    columns.forEach((c, i) => {
      const cell = r.getCell(i + 1)
      cell.font = { name: 'Calibri', size: 11, bold: !!c.bold }
      cell.border = BORDER
      cell.alignment = { vertical: 'middle', horizontal: align(c), wrapText: c.align === 'left' }
      if (c.numFmt) cell.numFmt = c.numFmt
      if (idx % 2 === 1) cell.fill = solid(ZEBRA)
    })
  })

  // totals row
  const totalsRow = ws.getRow(5 + rows.length)
  columns.forEach((c, i) => {
    const cell = totalsRow.getCell(i + 1)
    if (i === 0) cell.value = 'Total'
    else if (c.sum) cell.value = rows.reduce((sum, v) => sum + (Number(v[i]) || 0), 0)
    cell.font = { name: 'Calibri', size: 11, bold: true }
    cell.fill = solid('FFDCE6F2')
    cell.border = BORDER
    cell.alignment = { vertical: 'middle', horizontal: align(c) }
  })

  ws.autoFilter = { from: 'A4', to: `${lastCol}${4 + rows.length}` }
  return ws
}

// documents = [{ employeeId, part, docType, name, pages }]
export function buildPagesReport(ExcelJS, documents, generatedAt) {
  const updated = generatedAt
    ? new Date(generatedAt).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—'
  const totalPages = documents.reduce((s, d) => s + d.pages, 0)
  const subtitle = `Page counts as of ${updated}  ·  ${documents.length} documents  ·  ${totalPages} pages`

  const wb = new ExcelJS.Workbook()
  wb.creator = 'HCM Archive Dashboard'
  wb.created = new Date()

  /* ---- per employee ---- */
  const byEmp = new Map()
  documents.forEach((d) => {
    const e = byEmp.get(d.employeeId) || { employeeId: d.employeeId, docs: 0, pages: 0, largest: null }
    e.docs += 1
    e.pages += d.pages
    if (!e.largest || d.pages > e.largest.pages) e.largest = d
    byEmp.set(d.employeeId, e)
  })
  const empRows = [...byEmp.values()]
    .sort((a, b) => b.pages - a.pages)
    .map((e) => [
      e.employeeId,
      e.docs,
      e.pages,
      Math.round((e.pages / e.docs) * 10) / 10,
      e.largest.docType,
      e.largest.pages,
    ])

  addSheet(
    wb,
    'Pages per Employee',
    'HCM Archive – Pages Scanned per Employee',
    subtitle,
    [
      { header: 'Employee ID', width: 16, bold: true },
      { header: 'Documents', width: 13, sum: true },
      { header: 'Pages', width: 12, sum: true },
      { header: 'Avg Pages / Document', width: 16, numFmt: '0.0' },
      { header: 'Largest Document', width: 46, align: 'left' },
      { header: 'Largest Doc Pages', width: 14 },
    ],
    empRows
  )

  /* ---- per document type ---- */
  const byType = new Map()
  documents.forEach((d) => {
    const x = byType.get(d.docType) || { docType: d.docType, docs: 0, pages: 0 }
    x.docs += 1
    x.pages += d.pages
    byType.set(d.docType, x)
  })
  const typeRows = [...byType.values()]
    .sort((a, b) => b.pages - a.pages)
    .map((x) => [
      x.docType,
      x.docs,
      x.pages,
      Math.round((x.pages / x.docs) * 10) / 10,
      x.pages / Math.max(1, totalPages),
    ])

  addSheet(
    wb,
    'Pages per Document Type',
    'HCM Archive – Pages Scanned per Document Type',
    subtitle,
    [
      { header: 'Document Type', width: 50, align: 'left', bold: true },
      { header: 'Documents', width: 13, sum: true },
      { header: 'Pages', width: 12, sum: true },
      { header: 'Avg Pages / Document', width: 16, numFmt: '0.0' },
      { header: 'Share of Pages', width: 14, numFmt: '0%' },
    ],
    typeRows
  )

  /* ---- every document ---- */
  const docRows = [...documents]
    .sort(
      (a, b) =>
        a.employeeId.localeCompare(b.employeeId) || a.part.localeCompare(b.part) || a.docType.localeCompare(b.docType)
    )
    .map((d) => [d.employeeId, d.part, d.docType, d.name, d.pages])

  addSheet(
    wb,
    'All Documents',
    'HCM Archive – Pages per Document',
    subtitle,
    [
      { header: 'Employee ID', width: 16, bold: true },
      { header: 'Part', width: 10 },
      { header: 'Document Type', width: 44, align: 'left' },
      { header: 'Document Name', width: 52, align: 'left' },
      { header: 'Pages', width: 10, sum: true },
    ],
    docRows
  )

  return wb
}

export async function downloadPagesReport(documents, generatedAt) {
  const { default: ExcelJS } = await import('exceljs')
  const wb = buildPagesReport(ExcelJS, documents, generatedAt)
  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `HCM_Pages_Scanned_${new Date().toISOString().slice(0, 10)}.xlsx`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}