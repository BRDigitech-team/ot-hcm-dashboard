// Real prod structure (employee IDs, document types, exact page counts) from the page-count run on 20 Nov 2026.
// Format: [employeeId, part, docType index, pages]
const TYPES = [
  "Employee Contract",
  "Code of Conduct",
  "Disclosure of relatives' form",
  "Medical Check-up",
  "Security Clearance Certificate",
  "Employment Offer",
  "Employment Approval Forms",
  "GOSI report",
  "Educational Qualifications",
  "Training Cores",
  "Clearance from all previous employers (Optional)",
  "Interview Evaluation forms",
  "CV",
  "Bank IBAN number",
  "Copy of Valid Saudi ID/Iqama",
  "Copy of valid passport (for non-saudi)",
  "Copy of valid driving license (for drivers)",
  "Copy of Saudi Family Card (For Saudis the married)",
  "Other Documents (optional)",
  "Photographs (4x3)",
  "Administrative decisions",
  "Employee medical record",
  "Employee Training record & performance evaluation"
]

const ROWS = [
  ["200002", "A", 10, 2],
  ["200002", "A", 1, 27],
  ["200002", "A", 12, 5],
  ["200002", "A", 8, 4],
  ["200002", "A", 0, 8],
  ["200002", "A", 7, 1],
  ["200002", "A", 9, 21],
  ["200002", "B", 17, 1],
  ["200002", "B", 16, 1],
  ["200002", "B", 14, 1],
  ["200002", "B", 18, 3],
  ["200002", "B", 19, 1],
  ["200002", "C", 20, 91],
  ["200002", "D", 21, 1],
  ["200002", "E", 22, 14],
  ["200003", "A", 1, 7],
  ["200003", "A", 12, 2],
  ["200003", "A", 8, 8],
  ["200003", "A", 0, 8],
  ["200003", "A", 7, 3],
  ["200003", "A", 9, 33],
  ["200003", "B", 13, 1],
  ["200003", "B", 17, 1],
  ["200003", "B", 15, 1],
  ["200003", "B", 14, 1],
  ["200003", "B", 18, 3],
  ["200003", "B", 19, 1],
  ["200003", "C", 20, 40],
  ["200003", "D", 21, 2],
  ["200003", "E", 22, 12],
  ["200004", "A", 1, 13],
  ["200004", "A", 12, 8],
  ["200004", "A", 2, 2],
  ["200004", "A", 8, 8],
  ["200004", "A", 0, 8],
  ["200004", "A", 6, 17],
  ["200004", "A", 5, 2],
  ["200004", "A", 7, 1],
  ["200004", "A", 11, 2],
  ["200004", "A", 3, 2],
  ["200004", "A", 9, 39],
  ["200004", "B", 13, 1],
  ["200004", "B", 17, 1],
  ["200004", "B", 18, 2],
  ["200004", "C", 20, 75],
  ["200004", "D", 21, 8],
  ["200004", "E", 22, 28],
  ["200005", "A", 10, 1],
  ["200005", "A", 1, 13],
  ["200005", "A", 12, 4],
  ["200005", "A", 8, 3],
  ["200005", "A", 0, 8],
  ["200005", "A", 7, 3],
  ["200005", "A", 11, 2],
  ["200005", "A", 9, 36],
  ["200005", "B", 17, 1],
  ["200005", "B", 14, 3],
  ["200005", "B", 18, 2],
  ["200005", "B", 19, 1],
  ["200005", "C", 20, 96],
  ["200005", "D", 21, 10],
  ["200005", "E", 22, 12],
  ["200006", "A", 10, 4],
  ["200006", "A", 1, 13],
  ["200006", "A", 12, 3],
  ["200006", "A", 8, 4],
  ["200006", "A", 0, 12],
  ["200006", "A", 6, 16],
  ["200006", "A", 5, 4],
  ["200006", "A", 7, 2],
  ["200006", "A", 11, 9],
  ["200006", "A", 3, 1],
  ["200006", "A", 9, 64],
  ["200006", "B", 17, 1],
  ["200006", "B", 16, 1],
  ["200006", "B", 14, 1],
  ["200006", "B", 18, 1],
  ["200006", "B", 19, 1],
  ["200006", "C", 20, 57],
  ["200006", "D", 21, 10],
  ["200006", "E", 22, 43],
  ["200008", "A", 10, 2],
  ["200008", "A", 1, 12],
  ["200008", "A", 12, 1],
  ["200008", "A", 8, 1],
  ["200008", "A", 0, 8],
  ["200008", "A", 7, 2],
  ["200008", "A", 9, 22],
  ["200008", "B", 13, 1],
  ["200008", "B", 14, 1],
  ["200008", "B", 18, 2],
  ["200008", "B", 19, 1],
  ["200008", "C", 20, 63],
  ["200008", "D", 21, 9],
  ["200008", "E", 22, 9],
  ["200009", "A", 1, 19],
  ["200009", "A", 12, 5],
  ["200009", "A", 8, 1],
  ["200009", "A", 0, 21],
  ["200009", "A", 6, 18],
  ["200009", "A", 7, 1],
  ["200009", "A", 11, 1],
  ["200009", "A", 9, 17],
  ["200009", "B", 13, 1],
  ["200009", "B", 17, 2],
  ["200009", "B", 14, 3],
  ["200009", "B", 18, 1],
  ["200009", "B", 19, 1],
  ["200009", "C", 20, 56],
  ["200009", "D", 21, 3],
  ["200009", "E", 22, 2],
  ["200010", "A", 10, 4],
  ["200010", "A", 1, 12],
  ["200010", "A", 12, 4],
  ["200010", "A", 8, 5],
  ["200010", "A", 0, 21],
  ["200010", "A", 6, 8],
  ["200010", "A", 5, 1],
  ["200010", "A", 7, 2],
  ["200010", "B", 17, 1],
  ["200010", "B", 14, 1],
  ["200010", "B", 18, 2],
  ["200010", "B", 19, 1],
  ["200010", "C", 20, 51],
  ["200010", "D", 21, 4],
  ["200010", "E", 22, 3],
  ["200011", "A", 10, 5],
  ["200011", "A", 1, 18],
  ["200011", "A", 12, 6],
  ["200011", "A", 8, 6],
  ["200011", "A", 0, 22],
  ["200011", "A", 6, 11],
  ["200011", "A", 5, 1],
  ["200011", "A", 7, 2],
  ["200011", "A", 11, 1],
  ["200011", "A", 9, 8],
  ["200011", "B", 13, 1],
  ["200011", "B", 17, 2],
  ["200011", "B", 14, 1],
  ["200011", "B", 18, 4],
  ["200011", "B", 19, 1],
  ["200011", "C", 20, 14],
  ["200011", "D", 21, 17],
  ["200011", "E", 22, 3],
  ["200014", "A", 10, 4],
  ["200014", "A", 1, 10],
  ["200014", "A", 12, 3],
  ["200014", "A", 2, 1],
  ["200014", "A", 8, 25],
  ["200014", "A", 0, 8],
  ["200014", "A", 6, 13],
  ["200014", "A", 5, 7],
  ["200014", "A", 7, 3],
  ["200014", "A", 11, 1],
  ["200014", "A", 3, 5],
  ["200014", "B", 13, 3],
  ["200014", "B", 17, 1],
  ["200014", "B", 14, 1],
  ["200014", "C", 20, 4],
  ["200014", "D", 21, 7],
  ["200014", "E", 22, 1],
  ["200015", "A", 10, 1],
  ["200015", "A", 1, 10],
  ["200015", "A", 12, 9],
  ["200015", "A", 2, 1],
  ["200015", "A", 8, 11],
  ["200015", "A", 0, 8],
  ["200015", "A", 6, 20],
  ["200015", "A", 5, 5],
  ["200015", "A", 7, 2],
  ["200015", "A", 3, 15],
  ["200015", "A", 9, 4],
  ["200015", "B", 13, 1],
  ["200015", "B", 17, 1],
  ["200015", "B", 14, 3],
  ["200015", "B", 19, 1],
  ["200015", "C", 20, 3],
  ["200032", "A", 10, 7],
  ["200032", "A", 1, 10],
  ["200032", "A", 12, 8],
  ["200032", "A", 2, 1],
  ["200032", "A", 8, 6],
  ["200032", "A", 0, 9],
  ["200032", "A", 6, 6],
  ["200032", "A", 5, 9],
  ["200032", "A", 7, 5],
  ["200032", "A", 11, 3],
  ["200032", "A", 3, 8],
  ["200032", "A", 4, 4],
  ["200032", "B", 13, 1],
  ["200032", "B", 14, 2],
  ["200032", "B", 19, 1],
  ["200032", "C", 20, 12],
  ["200032", "D", 21, 1],
  ["200032", "E", 22, 2],
  ["200038", "A", 10, 1],
  ["200038", "A", 1, 21],
  ["200038", "A", 12, 4],
  ["200038", "A", 2, 1],
  ["200038", "A", 8, 9],
  ["200038", "A", 0, 7],
  ["200038", "A", 5, 3],
  ["200038", "A", 7, 4],
  ["200038", "A", 11, 7],
  ["200038", "A", 3, 2],
  ["200038", "A", 9, 6],
  ["200038", "B", 13, 1],
  ["200038", "B", 17, 1],
  ["200038", "B", 14, 1],
  ["200038", "C", 20, 1],
  ["200039", "A", 1, 7],
  ["200039", "A", 12, 2],
  ["200039", "A", 8, 5],
  ["200039", "A", 0, 8],
  ["200039", "A", 7, 1],
  ["200039", "A", 9, 55],
  ["200039", "B", 17, 1],
  ["200039", "B", 14, 2],
  ["200039", "B", 19, 1],
  ["200039", "C", 20, 116],
  ["200039", "D", 21, 8],
  ["200039", "E", 22, 10],
  ["200040", "A", 1, 12],
  ["200040", "A", 12, 4],
  ["200040", "A", 8, 14],
  ["200040", "A", 0, 8],
  ["200040", "A", 7, 2],
  ["200040", "A", 9, 33],
  ["200040", "B", 13, 1],
  ["200040", "B", 17, 1],
  ["200040", "B", 14, 2],
  ["200040", "B", 18, 1],
  ["200040", "B", 19, 1],
  ["200040", "D", 21, 3],
  ["200040", "E", 22, 14],
]

// ⚠️ Used ONLY by `npm run dev` on your laptop. Not included in `npm run build`.
// Built from real prod structure so the UI looks like the real thing on localhost.
// Folder IDs, document IDs and archive dates are made up (not real OT IDs).

const pad = (n) => String(n).padStart(2, '0')
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/* ---------- employees ---------- */
const EMP_IDS = [...new Set(ROWS.map((r) => r[0]))]

// Archive dates, set up to test the calendar:
//  - quiet days with 1 employee, normal days with 2–3
//  - 24 Nov (busy day, 10 employees): 2 new employees archived in full, plus a follow-up
//    of Parts C, D and E for the first 8 employees, so the day agenda has to scroll
const ARCHIVE_PLAN = [
  ['2026-10-05', [0]],
  ['2026-10-12', [1, 2]],
  ['2026-10-20', [3]],
  ['2026-11-02', [4, 5]],
  ['2026-11-04', [6]],
  ['2026-11-10', [7]],
  ['2026-11-17', [8, 9, 10]],
  ['2026-11-23', [11, 12]],
  ['2026-11-24', [13, 14]],
]
const FOLLOW_UP_DATE = '2026-11-24'
const FOLLOW_UP_PARTS = ['C', 'D', 'E']
const FOLLOW_UP_EMPLOYEES = 8

const baseDate = (index) => (ARCHIVE_PLAN.find(([, list]) => list.includes(index)) || ARCHIVE_PLAN[0])[0]

const EMPLOYEES = EMP_IDS.map((employeeId, i) => ({
  employeeId,
  index: i,
  folderId: 6924700 + i,
  date: baseDate(i),
}))
const EMP = new Map(EMPLOYEES.map((e) => [e.employeeId, e]))

/* ---------- documents ---------- */
const DOCUMENTS = ROWS.map(([employeeId, part, typeIndex, pages], i) => {
  const e = EMP.get(employeeId)
  const docType = TYPES[typeIndex]
  return {
    docId: 7000000 + i,
    name: `${employeeId}_${docType}`,
    employeeId,
    employeeFolderId: e.folderId,
    part: `Part ${part}`,
    partFolderId: e.folderId * 10 + part.charCodeAt(0),
    docType,
    docTypeFolderId: 8000000 + i,
    pages,
    date: e.index < FOLLOW_UP_EMPLOYEES && FOLLOW_UP_PARTS.includes(part) ? FOLLOW_UP_DATE : e.date,
    time: `${pad(9 + Math.floor((i % 40) / 6))}:${pad((i * 7) % 60)}`,
  }
})

/* ---------- WebReport mocks ---------- */
// Made-up names (dev only) to test the Employee Name column; one employee has no name, like a file without the attribute
const MOCK_NAMES = [
  'Ahmed Al-Qahtani', 'Faisal Al-Dossary', 'Nora Al-Shehri', 'Khalid Al-Otaibi', 'Sara Al-Harbi',
  'Omar Al-Ghamdi', 'Reem Al-Mutairi', 'Yousef Al-Zahrani', 'Hind Al-Subaie', 'Turki Al-Anazi',
  'Lama Al-Rashid', 'Majed Al-Shammari', 'Abdullah Al-Malki', 'Dana Al-Saud', '',
]

// Same columns as the "HCM Employees Page JSON" WebReport on LR_HCM_EmployeeSummary
function employeesPage(params) {
  const page = Math.max(1, Number(params.inputlabel1) || 1)
  const size = Math.min(100, Number(params.inputlabel2) || 15)
  const q = String(params.inputlabel3 || '-').trim()
  const all = EMPLOYEES.map((e, i) => ({
    folderId: e.folderId,
    employeeId: e.employeeId,
    name: MOCK_NAMES[i] || e.employeeId,
    docs: DOCUMENTS.filter((d) => d.employeeId === e.employeeId).length,
  }))
    .filter((e) => q === '-' || e.employeeId.includes(q) || e.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name) || a.folderId - b.folderId)
  const rows = all.slice((page - 1) * size, page * size)
  return {
    items: [
      ...rows.map((e) => ({ ...e, totalRows: all.length, grandTotalDocs: DOCUMENTS.length })),
      null,
    ],
  }
}
function totals() {
  return { totalEmployees: EMPLOYEES.length, totalDocuments: DOCUMENTS.length }
}

function employees() {
  return {
    items: [
      ...EMPLOYEES.map((e) => ({
        folderId: e.folderId,
        employeeId: e.employeeId,
        docs: DOCUMENTS.filter((d) => d.employeeId === e.employeeId).length,
      })),
      null,
    ],
  }
}

function folderDetails(params) {
  const e = EMPLOYEES.find((x) => String(x.folderId) === String(params.inputlabel1))
  if (!e) return { items: [null] }
  const docs = DOCUMENTS.filter((d) => d.employeeId === e.employeeId)

  const rows = [{ folderId: e.folderId, parentId: 6924689, name: e.employeeId, level: 0, directDocs: 0, totalDocs: docs.length }]
  const parts = [...new Set(docs.map((d) => d.part))].sort()
  parts.forEach((p) => {
    const partDocs = docs.filter((d) => d.part === p)
    rows.push({
      folderId: partDocs[0].partFolderId,
      parentId: e.folderId,
      name: p,
      level: 1,
      directDocs: 0,
      totalDocs: partDocs.length,
    })
    partDocs.forEach((d) =>
      rows.push({
        folderId: d.docTypeFolderId,
        parentId: d.partFolderId,
        name: d.docType,
        level: 2,
        directDocs: 1,
        totalDocs: 1,
      })
    )
  })
  return { items: [...rows, null] }
}

function allDocTypes() {
  return {
    items: [
      ...DOCUMENTS.map((d) => ({
        employeeId: d.employeeId,
        employeeFolderId: d.employeeFolderId,
        part: d.part,
        docType: d.docType,
        docTypeFolderId: d.docTypeFolderId,
        docs: 1,
      })),
      // a non-employee folder, to check it gets filtered out
      { employeeId: '01 - HCM Employee Archiving Search Form', employeeFolderId: 1, part: '', docType: '', docTypeFolderId: 0, docs: 0 },
      null,
    ],
  }
}

function calendar(params) {
  const prefix = `${params.inputlabel1}-${pad(Number(params.inputlabel2))}`
  return {
    items: [
      ...DOCUMENTS.filter((d) => d.date.startsWith(prefix)).map((d) => ({
        docId: d.docId,
        name: d.name,
        date: d.date,
        time: d.time,
        employeeId: d.employeeId,
        employeeFolderId: d.employeeFolderId,
        part: d.part,
        docType: d.docType,
        docTypeFolderId: d.docTypeFolderId,
      })),
      null,
    ],
  }
}

function trend() {
  const byDay = new Map()
  DOCUMENTS.forEach((d) => {
    const v = byDay.get(d.date) || { docs: 0, employees: new Set() }
    v.docs += 1
    v.employees.add(d.employeeId)
    byDay.set(d.date, v)
  })
  return {
    items: [
      ...[...byDay.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, v]) => ({ date, docs: v.docs, employees: v.employees.size })),
      null,
    ],
  }
}

// Same shape as HCM_Page_Counts.json published by the page-count script
function pages() {
  const documents = DOCUMENTS.map((d) => ({
    docId: d.docId,
    name: d.name,
    employeeId: d.employeeId,
    employeeFolderId: d.employeeFolderId,
    part: d.part,
    docType: d.docType,
    modified: '',
    pages: d.pages,
  }))
  return {
    generatedAt: '2026-11-20T15:00:00+03:00',
    totals: {
      pages: documents.reduce((s, d) => s + d.pages, 0),
      documents: documents.length,
      employees: EMPLOYEES.length,
    },
    documents,
    errors: [],
  }
}

const mocks = { totals, employees, employeesPage, folderDetails, allDocTypes, calendar, trend, pages }

export function getMock(name, params = {}) {
  const fn = mocks[name]
  if (!fn) return Promise.reject(new Error('NOT_CONFIGURED'))
  return new Promise((resolve) => setTimeout(() => resolve(fn(params)), 400))
}