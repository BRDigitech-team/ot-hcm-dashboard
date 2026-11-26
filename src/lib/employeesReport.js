import { CHECKLIST } from './checklist'

const NAVY = 'FF002060'
const WHITE = 'FFFFFFFF'
const ZEBRA = 'FFF3F6FB'
const thin = { style: 'thin', color: { argb: 'FFBFBFBF' } }
const BORDER = { top: thin, left: thin, bottom: thin, right: thin }

const BAND = {
  complete: { fill: 'FFC6EFCE', font: 'FF006100' },
  partial: { fill: 'FFFFEB9C', font: 'FF9C5700' },
  low: { fill: 'FFFFC7CE', font: 'FF9C0006' },
}
const bandOf = (pct) => (pct === 100 ? BAND.complete : pct >= 50 ? BAND.partial : BAND.low)
const solid = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } })

function titleRows(ws, lastCol, title, subtitle) {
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
}

function headerCell(cell, value, { rotate = false } = {}) {
  cell.value = value
  cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: WHITE } }
  cell.fill = solid(NAVY)
  cell.border = BORDER
  cell.alignment = rotate
    ? { textRotation: 90, vertical: 'bottom', horizontal: 'center', wrapText: true }
    : { vertical: 'middle', horizontal: 'center', wrapText: true }
}

// employees = [{ employeeId, name?, docs, checklist, pct, missing }]
export function buildEmployeesReport(ExcelJS, employees) {
  const list = [...employees].sort((a, b) => a.pct - b.pct || b.missing.length - a.missing.length)
  const incomplete = list.filter((e) => e.pct < 100).length
  const totalMissing = list.reduce((s, e) => s + e.missing.length, 0)
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

  const wb = new ExcelJS.Workbook()
  wb.creator = 'HCM Archive Dashboard'
  wb.created = new Date()

  /* ---------------- Sheet 1: Missing documents ---------------- */
  const ws = wb.addWorksheet('Missing Documents', {
    views: [{ state: 'frozen', ySplit: 4, showGridLines: false }],
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  ws.columns = [{ width: 16 }, { width: 28 }, { width: 14 }, { width: 16 }, { width: 15 }, { width: 14 }, { width: 12 }, { width: 70 }]

  titleRows(
    ws,
    'H',
    'HCM Archive – Missing Documents Report',
    `Generated ${today}  ·  ${list.length} employees  ·  ${incomplete} incomplete  ·  ${totalMissing} missing required documents`
  )

  const headers = [
    'Employee ID',
    'Employee Name',
    'Documents Archived',
    'Required Archived',
    'Completeness',
    'Status',
    'Missing Count',
    'Missing Required Documents',
  ]
  headers.forEach((h, i) => headerCell(ws.getRow(4).getCell(i + 1), h))
  ws.getRow(4).height = 32

  list.forEach((e, idx) => {
    const r = ws.getRow(5 + idx)
    const band = bandOf(e.pct)
    const missingNames = e.missing.map((m) => `• ${m.name}`).join('\n')

    r.values = [
      e.employeeId,
      e.name || '',
      e.docs,
      `${e.checklist.requiredFound} / ${e.checklist.requiredTotal}`,
      e.pct / 100,
      e.pct === 100 ? 'Complete' : 'Incomplete',
      e.missing.length,
      missingNames || '—',
    ]

    r.eachCell({ includeEmpty: true }, (cell, col) => {
      cell.font = { name: 'Calibri', size: 11 }
      cell.border = BORDER
      cell.alignment = { vertical: 'top', horizontal: col === 2 || col === 8 ? 'left' : 'center', wrapText: col === 8 }
      if (idx % 2 === 1) cell.fill = solid(ZEBRA)
    })

    const pctCell = r.getCell(5)
    pctCell.numFmt = '0%'
    ;[pctCell, r.getCell(6)].forEach((c) => {
      c.fill = solid(band.fill)
      c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: band.font } }
    })

    r.height = Math.max(20, e.missing.length * 15 + 6)
  })

  ws.autoFilter = { from: 'A4', to: `H${4 + list.length}` }

  /* ---------------- Sheet 2: Document status matrix ---------------- */
  const ws2 = wb.addWorksheet('Document Status', {
    views: [{ state: 'frozen', xSplit: 1, ySplit: 4, showGridLines: false }],
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })

  const docCols = CHECKLIST.length
  const lastColNum = docCols + 2
  const lastCol = ws2.getColumn(lastColNum).letter

  ws2.getColumn(1).width = 16
  for (let c = 2; c <= docCols + 1; c++) ws2.getColumn(c).width = 5.5
  ws2.getColumn(lastColNum).width = 14

  titleRows(
    ws2,
    lastCol,
    'HCM Archive – Document Status per Employee',
    `Generated ${today}  ·  ✓ Archived   ✗ Missing (required)   – Not archived (optional / if applicable)`
  )

  headerCell(ws2.getRow(4).getCell(1), 'Employee ID')
  CHECKLIST.forEach((d, i) => headerCell(ws2.getRow(4).getCell(i + 2), `${d.part} · ${d.name}`, { rotate: true }))
  headerCell(ws2.getRow(4).getCell(lastColNum), 'Completeness')
  ws2.getRow(4).height = 190

  list.forEach((e, idx) => {
    const r = ws2.getRow(5 + idx)
    const statusByName = new Map(e.checklist.rows.map((x) => [x.name, x.status]))

    const id = r.getCell(1)
    id.value = e.employeeId
    id.font = { name: 'Calibri', size: 11, bold: true }
    id.border = BORDER
    id.alignment = { vertical: 'middle', horizontal: 'center' }

    CHECKLIST.forEach((d, i) => {
      const st = statusByName.get(d.name)
      const c = r.getCell(i + 2)
      c.border = BORDER
      c.alignment = { vertical: 'middle', horizontal: 'center' }
      if (st === 'found') {
        c.value = '✓'
        c.fill = solid(BAND.complete.fill)
        c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: BAND.complete.font } }
      } else if (st === 'missing') {
        c.value = '✗'
        c.fill = solid(BAND.low.fill)
        c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: BAND.low.font } }
      } else {
        c.value = '–'
        c.fill = solid('FFF2F2F2')
        c.font = { name: 'Calibri', size: 11, color: { argb: 'FF7F7F7F' } }
      }
    })

    const band = bandOf(e.pct)
    const p = r.getCell(lastColNum)
    p.value = e.pct / 100
    p.numFmt = '0%'
    p.border = BORDER
    p.alignment = { vertical: 'middle', horizontal: 'center' }
    p.fill = solid(band.fill)
    p.font = { name: 'Calibri', size: 11, bold: true, color: { argb: band.font } }
    r.height = 20
  })

  ws2.autoFilter = { from: 'A4', to: `${lastCol}${4 + list.length}` }

  return wb
}

// Builds the report in the browser and downloads it
export async function downloadEmployeesReport(employees) {
  const { default: ExcelJS } = await import('exceljs')
  const wb = buildEmployeesReport(ExcelJS, employees)
  const buffer = await wb.xlsx.writeBuffer()

  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `HCM_Missing_Documents_${new Date().toISOString().slice(0, 10)}.xlsx`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}