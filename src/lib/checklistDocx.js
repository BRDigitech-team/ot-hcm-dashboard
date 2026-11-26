import JSZip from 'jszip'
import templateUrl from '../assets/checklist-template.docx?inline'
import { norm } from './checklist'

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
const XML_NS = 'http://www.w3.org/XML/1998/namespace'
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

const CHECKED = '☑'
const UNCHECKED = '☐'

// Parts A & B rows: [text in the form's first column, checklist name used by the dashboard]
const TABLE_ROWS = [
  ['Employee contract', 'Employee Contract'],
  ['Code of conduct', 'Code of Conduct'],
  ['Disclosure of relatives’ form', "Disclosure of relatives' form"],
  ['Job description', 'Job Description'],
  ['Evacuation party from last of work', 'Evacuation party from last of work'],
  ['Medical check-up', 'Medical Check-up'],
  ['Clearance certificate', 'Security Clearance Certificate'],
  ['Employment offer', 'Employment Offer'],
  ['Employment approval forms', 'Employment Approval Forms'],
  ['GOSI report', 'GOSI report'],
  ['Educational qualifications.', 'Educational Qualifications'],
  ['Training cores', 'Training Cores'],
  ['Clearance from all the previous employers (optional)', 'Clearance from all previous employers (Optional)'],
  ['Interview evaluation forms', 'Interview Evaluation forms'],
  ['CV', 'CV'],
  ['Bank IBAN number', 'Bank IBAN number'],
  ['Copy of valid Saudi ID/Iqama.', 'Copy of Valid Saudi ID/Iqama'],
  ['Copy of valid passport (For Non-Saudi)', 'Copy of valid passport (for non-saudi)'],
  ['Work visa (For Non-Saudi)', 'Work Visa (for non-saudi)'],
  ['Copy of valid driving license (For drivers)', 'Copy of valid driving license (for drivers)'],
  ['Copy of Saudi family card (For Saudis the married)', 'Copy of Saudi Family Card (For Saudis the married)'],
  ['Copy of parents Id. (For only Saudi)', 'Copy parents id (for Saudi only)'],
  ['Copy of family (For Non-Saudi)', 'Copy of family (For Non-Saudi)'],
  ['Other documents (optional)', 'Other Documents (optional)'],
  ['Photographs (4×3)', 'Photographs (4x3)'],
]

// Parts C, D, E have no "Available" column: the mark is put at the start of the English text
const INLINE_ROWS = [
  ['Administrative decisions', 'Administrative decisions'],
  ['Employee medical record', 'Employee medical record'],
  ['Employee training record', 'Employee Training record & performance evaluation'],
]

// Order of children inside <w:pPr>; <w:jc> must come before these
const AFTER_JC = ['textDirection', 'textAlignment', 'textboxTightWrap', 'outlineLvl', 'divId', 'cnfStyle', 'rPr', 'sectPr', 'pPrChange']

/* ---------- small XML helpers ---------- */
const kids = (el, name) =>
  Array.from(el.childNodes).filter((n) => n.nodeType === 1 && n.namespaceURI === W && n.localName === name)

const textOf = (el) =>
  Array.from(el.getElementsByTagNameNS(W, 't'))
    .map((t) => t.textContent)
    .join('')

function el(doc, name, attrs = {}) {
  const node = doc.createElementNS(W, `w:${name}`)
  Object.entries(attrs).forEach(([k, v]) => node.setAttributeNS(W, `w:${k}`, String(v)))
  return node
}

function makeRun(doc, text, { font = 'Segoe UI Symbol', size = 24, bold = false, color } = {}) {
  const r = el(doc, 'r')
  const rPr = el(doc, 'rPr')
  rPr.appendChild(el(doc, 'rFonts', { ascii: font, hAnsi: font, cs: font, eastAsia: font }))
  if (bold) {
    rPr.appendChild(el(doc, 'b'))
    rPr.appendChild(el(doc, 'bCs'))
  }
  if (color) rPr.appendChild(el(doc, 'color', { val: color }))
  rPr.appendChild(el(doc, 'sz', { val: size }))
  rPr.appendChild(el(doc, 'szCs', { val: size }))
  r.appendChild(rPr)

  const t = el(doc, 't')
  t.setAttributeNS(XML_NS, 'xml:space', 'preserve')
  t.textContent = text
  r.appendChild(t)
  return r
}

function centerParagraph(doc, p) {
  let pPr = kids(p, 'pPr')[0]
  if (!pPr) {
    pPr = el(doc, 'pPr')
    p.insertBefore(pPr, p.firstChild)
  }
  let jc = kids(pPr, 'jc')[0]
  if (!jc) {
    jc = el(doc, 'jc')
    const before = Array.from(pPr.childNodes).find((n) => n.nodeType === 1 && AFTER_JC.includes(n.localName))
    pPr.insertBefore(jc, before || null)
  }
  jc.setAttributeNS(W, 'w:val', 'center')
}

// Replace the text of a table cell with a single run (keeps the cell's formatting)
function setCell(doc, tc, run) {
  const p = kids(tc, 'p')[0]
  if (!p) return
  kids(p, 'r').forEach((r) => p.removeChild(r))
  centerParagraph(doc, p)
  p.appendChild(run)
}

// Put a run visually at the start (left) of a paragraph.
// In right-to-left (bidi) paragraphs the logical end is shown on the left, so append there instead.
function prependRun(p, run) {
  const pPr = kids(p, 'pPr')[0]
  const rtl = pPr && kids(pPr, 'bidi').length > 0
  if (rtl) {
    const t = run.getElementsByTagNameNS(W, 't')[0]
    t.textContent = ` ${t.textContent.trim()}`
    p.appendChild(run)
    return
  }
  const first = Array.from(p.childNodes).find((n) => !(n.nodeType === 1 && n.localName === 'pPr'))
  p.insertBefore(run, first || null)
}

/* ---------- fill the template ---------- */
// rows = checklist rows from buildChecklist() (name + status)
export async function fillChecklistDocx(templateBuffer, { employeeId, employeeName = '', rows }) {
  const found = new Set((rows || []).filter((r) => r.status === 'found').map((r) => norm(r.name)))
  const mark = (checklistName) => (found.has(norm(checklistName)) ? CHECKED : UNCHECKED)
  const markColor = (checklistName) => (found.has(norm(checklistName)) ? '15803D' : '404040')

  const zip = await JSZip.loadAsync(templateBuffer)
  const xml = await zip.file('word/document.xml').async('string')
  const doc = new DOMParser().parseFromString(xml, 'application/xml')

  const tableRows = new Map(TABLE_ROWS.map(([formText, name]) => [norm(formText), name]))

  Array.from(doc.getElementsByTagNameNS(W, 'tr')).forEach((tr) => {
    const cells = kids(tr, 'tc')
    if (!cells.length) return
    const first = norm(textOf(cells[0]))

    // Emp. No / Name
    if (first === 'empno' && cells.length >= 5) {
      setCell(doc, cells[1], makeRun(doc, String(employeeId), { font: 'Times New Roman', size: 28, bold: true }))
      if (employeeName) {
        setCell(doc, cells[4], makeRun(doc, employeeName, { font: 'Times New Roman', size: 24, bold: true }))
      }
      return
    }

    // Parts A & B: mark goes in the "Available" column (2nd cell)
    if (cells.length === 3 && tableRows.has(first)) {
      const name = tableRows.get(first)
      setCell(doc, cells[1], makeRun(doc, mark(name), { size: 28, bold: true, color: markColor(name) }))
      return
    }

    // Parts C, D, E: mark goes before the English text
    INLINE_ROWS.forEach(([formText, name]) => {
      const key = norm(formText)
      const p = Array.from(tr.getElementsByTagNameNS(W, 'p')).find((para) => norm(textOf(para)).startsWith(key))
      if (p) prependRun(p, makeRun(doc, `${mark(name)} `, { size: 24, bold: true, color: markColor(name) }))
    })
  })

  let out = new XMLSerializer().serializeToString(doc)
  if (!out.startsWith('<?xml')) out = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + out
  zip.file('word/document.xml', out)

  return zip.generateAsync({ type: 'uint8array', mimeType: DOCX_MIME, compression: 'DEFLATE' })
}

/* ---------- load the embedded template ---------- */
async function loadTemplate() {
  if (templateUrl.startsWith('data:')) {
    const base64 = templateUrl.slice(templateUrl.indexOf(',') + 1)
    const bin = atob(base64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return bytes
  }
  const res = await fetch(templateUrl)
  return new Uint8Array(await res.arrayBuffer())
}

// Saves a Blob as a file
export function saveBlob(blob, filename) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

// Returns the filled checklist for one employee as a .docx Blob (used by the preview)
export async function createChecklistDocx({ employeeId, employeeName = '', rows }) {
  const template = await loadTemplate()
  const bytes = await fillChecklistDocx(template, { employeeId, employeeName, rows })
  return new Blob([bytes], { type: DOCX_MIME })
}

// Fills the official checklist for one employee and downloads it as .docx
export async function downloadChecklistDocx({ employeeId, employeeName = '', rows }) {
  const blob = await createChecklistDocx({ employeeId, employeeName, rows })
  saveBlob(blob, `Checklist_${employeeId}.docx`)
}