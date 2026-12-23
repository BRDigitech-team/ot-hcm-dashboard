
const FOLDERS = [
  'Circulars',
  'Complaints',
  'Contracts & Agreements',
  'Correspondence',
  'Decisions',
  'Incidents',
  'Meeting Minutes',
  'Policies & Procedures',
  'Reports',
]

const pad = (n) => String(n).padStart(2, '0')
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const normalizeFileId = (value) => String(value ?? '').trim().toUpperCase()

// Sample DCC archive rows. File IDs follow the duplicate-report examples (G-1, G-2, TEST).
const SEED = [
  { docId: 2383706, fileId: '01-2025-3', folderName: 'Circulars', title: 'Test Title', subject: 'Test Subject', date: '2026-05-21', time: '09:14' },
  { docId: 2383227, fileId: '01-2025-8', folderName: 'Complaints', title: 'Test for Title', subject: 'Test for Subject', date: '2026-05-12', time: '10:02' },
  { docId: 2383774, fileId: '01-2025-7', folderName: 'Contracts & Agreements', title: 'Title Test', subject: 'Subject Title', date: '2026-05-15', time: '11:20' },
  { docId: 2643643, fileId: '2024-IN-001', folderName: 'Contracts & Agreements', title: 'TEST Airport Expansion Phase 3 Approval', subject: 'Request for Approval', date: '2026-08-12', time: '13:05' },
  { docId: 2373377, fileId: '01-2025-1', folderName: 'Correspondence', title: 'Demo Title', subject: 'Demo Subject', date: '2026-05-20', time: '08:41' },
  { docId: 2383604, fileId: '1987654321', folderName: 'Correspondence', title: 'Direction from Ministry', subject: 'New Finance process', date: '2025-03-10', time: '14:18' },
  { docId: 2380444, fileId: '321321321', folderName: 'Correspondence', title: 'Correspondence from Ministry', subject: 'Directions from Finance Ministry', date: '2020-02-10', time: '09:55' },
  { docId: 2383475, fileId: '01-2025-2', folderName: 'Decisions', title: 'Demo Title', subject: 'Demo Subject', date: '2026-05-20', time: '15:33' },
  { docId: 2382945, fileId: '321321321', folderName: 'Decisions', title: 'Decision on', subject: 'Directions from Finance Ministry', date: '2026-04-28', time: '12:10' },
  { docId: 2793568, fileId: '999999', folderName: 'Decisions', title: 'TEST', subject: 'TEST', date: '2026-08-26', time: '16:44' },
  { docId: 3369975, fileId: 'TEST', folderName: 'Decisions', title: 'TEST', subject: 'TEST', date: '2026-12-19', time: '10:27' },
  { docId: 2383708, fileId: '03-2025-9', folderName: 'Incidents', title: 'Demo Title', subject: 'Demo Subject', date: '2026-05-22', time: '09:08' },
  { docId: 2383772, fileId: '01-2025-4', folderName: 'Meeting Minutes', title: 'Test Title', subject: 'Test Subject', date: '2026-05-14', time: '11:51' },
  { docId: 2811300, fileId: '11111', folderName: 'Meeting Minutes', title: '1a', subject: 'aa', date: '2026-09-07', time: '13:22' },
  { docId: 2373201, fileId: '866467378', folderName: 'Meeting Minutes', title: 'Defence', subject: 'Defence', date: '2026-04-26', time: '08:19' },
  { docId: 2383476, fileId: '03-2025-6', folderName: 'Policies & Procedures', title: 'TestTitle', subject: 'TestSubject', date: '2026-05-09', time: '10:36' },
  { docId: 2383707, fileId: '02-2025-5', folderName: 'Reports', title: 'DemoTitle', subject: 'DemoSubject', date: '2026-05-17', time: '14:02' },
  { docId: 2816375, fileId: '12345', folderName: 'Reports', title: '123456', subject: 'test', date: '2026-08-14', time: '15:47' },
  { docId: 3401001, fileId: 'G-1', folderName: 'Circulars', title: 'G-1 circular', subject: 'Shared File ID', date: '2026-11-04', time: '09:12' },
  { docId: 3401002, fileId: 'G-1', folderName: 'Complaints', title: 'G-1 complaint', subject: 'Shared File ID', date: '2026-11-18', time: '10:40' },
  { docId: 3401003, fileId: 'G-1', folderName: 'Contracts & Agreements', title: 'G-1 contract', subject: 'Shared File ID', date: '2026-12-03', time: '11:05' },
  { docId: 3401004, fileId: 'G-2', folderName: 'Circulars', title: 'G-2 circular', subject: 'Shared File ID', date: '2026-10-09', time: '08:55' },
  { docId: 3401005, fileId: 'G-2', folderName: 'Correspondence', title: 'G-2 correspondence', subject: 'Shared File ID', date: '2026-12-11', time: '16:21' },
  { docId: 3401006, fileId: 'test', folderName: 'Reports', title: 'Lowercase test ID', subject: 'Normalized with TEST', date: '2026-12-08', time: '12:48' },
  { docId: 3401007, fileId: 'DEC-2026-01', folderName: 'Decisions', title: 'December decision', subject: 'Monthly archive', date: '2026-12-02', time: '09:30' },
  { docId: 3401008, fileId: 'DEC-2026-02', folderName: 'Reports', title: 'December report', subject: 'Monthly archive', date: '2026-12-15', time: '14:16' },
  { docId: 3401009, fileId: 'DEC-2026-03', folderName: 'Correspondence', title: 'December correspondence', subject: 'Monthly archive', date: '2026-12-22', time: '10:03' },
  { docId: 3401010, fileId: 'DEC-2026-04', folderName: 'Meeting Minutes', title: 'December minutes', subject: 'Monthly archive', date: '2026-12-23', time: '11:11' },
]

function generatedDocs() {
  const out = []
  let n = 0
  for (let year = 2025; year <= 2026; year++) {
    for (let month = 1; month <= 12; month++) {
      if (year === 2026 && month === 12) continue
      const days = [3, 8, 14, 19, 25]
      days.forEach((day, i) => {
        const folderName = FOLDERS[(n + i) % FOLDERS.length]
        const fileId = `DCC-${year}-${pad(month)}-${pad(day)}`
        const date = `${year}-${pad(month)}-${pad(day)}`
        out.push({
          docId: 3500000 + n,
          fileId,
          folderName,
          title: `${folderName} ${fileId}`,
          subject: 'Archived DCC document',
          date,
          time: `${pad(9 + (n % 7))}:${pad((n * 7) % 60)}`,
        })
        n += 1
      })
    }
  }
  return out
}

const DOCUMENTS = [...SEED, ...generatedDocs()].map((d) => ({
  ...d,
  name: `${d.fileId}_${d.folderName.replace(/[^A-Za-z0-9]+/g, '_')}_${d.date.slice(8, 10)}-${d.date.slice(5, 7)}-${d.date.slice(0, 4)}`,
  fileIdNorm: normalizeFileId(d.fileId),
}))

function withFileId(docs) {
  return docs.filter((d) => d.fileIdNorm)
}

function thisMonthPrefix() {
  const t = new Date()
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}`
}

function uniqueIds(docs) {
  return new Set(docs.map((d) => d.fileIdNorm)).size
}

function totalDocuments() {
  const total = withFileId(DOCUMENTS).length
  return {
    totalDocuments: total,
    items: [{ totalDocuments: total }, null],
  }
}

function monthlyDocuments() {
  const prefix = thisMonthPrefix()
  const monthly = withFileId(DOCUMENTS).filter((d) => d.date.startsWith(prefix)).length
  return {
    monthlyDocuments: monthly,
    items: [{ monthlyDocuments: monthly }, null],
  }
}

function duplicateDetection() {
  const docs = withFileId(DOCUMENTS)
  const prefix = thisMonthPrefix()
  const groups = new Map()

  docs.forEach((d) => {
    const g = groups.get(d.fileIdNorm) || { fileId: d.fileIdNorm, folders: new Set(), docs: [] }
    g.folders.add(d.folderName)
    g.docs.push(d)
    groups.set(d.fileIdNorm, g)
  })

  const totalUniqueFileIds = groups.size
  const thisMonthUniqueFileIds = uniqueIds(docs.filter((d) => d.date.startsWith(prefix)))

  const rows = [...groups.values()]
    .sort((a, b) => b.folders.size - a.folders.size || a.fileId.localeCompare(b.fileId))
    .map((g) => {
      const folderNames = [...g.folders].sort()
      return {
        fileId: g.fileId,
        totalFolders: folderNames.length,
        folderNames: folderNames.join(', '),
        folders: folderNames,
        status: folderNames.length > 1 ? 'Duplicate' : 'Unique',
        totalUniqueFileIds,
        thisMonthUniqueFileIds,
      }
    })

  return {
    totalUniqueFileIds,
    thisMonthUniqueFileIds,
    items: [...rows, null],
  }
}

function archivingTrend() {
  const byDay = new Map()
  withFileId(DOCUMENTS).forEach((d) => {
    const v = byDay.get(d.date) || { docs: 0, fileIds: new Set() }
    v.docs += 1
    v.fileIds.add(d.fileIdNorm)
    byDay.set(d.date, v)
  })

  return {
    items: [
      ...[...byDay.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, v]) => ({
          date,
          DocumentCount: v.docs,
          UniqueFileIdCount: v.fileIds.size,
        })),
      null,
    ],
  }
}

function archivedDocuments(params) {
  const selected = String(params.SelectedDate || params.inputlabel1 || ymd(new Date()))
  const page = Math.max(1, Number(params.PageNumber || params.inputlabel2) || 1)
  const size = Math.min(100, Number(params.PageSize || params.inputlabel3) || 15)
  const all = withFileId(DOCUMENTS)
    .filter((d) => d.date === selected)
    .sort((a, b) => a.time.localeCompare(b.time) || a.docId - b.docId)
  const rows = all.slice((page - 1) * size, page * size)

  return {
    items: [
      ...rows.map((d) => ({
        docId: d.docId,
        name: d.name,
        fileId: d.fileId,
        folderName: d.folderName,
        date: d.date,
        time: d.time,
        title: d.title,
        subject: d.subject,
        totalRows: all.length,
        pageNumber: page,
        pageSize: size,
      })),
      null,
    ],
  }
}

const mocks = {
  totalDocuments,
  monthlyDocuments,
  duplicateDetection,
  archivingTrend,
  archivedDocuments,
}

export function getMock(name, params = {}) {
  const fn = mocks[name]
  if (!fn) return Promise.reject(new Error('NOT_CONFIGURED'))
  return new Promise((resolve) => setTimeout(() => resolve(fn(params)), 400))
}
