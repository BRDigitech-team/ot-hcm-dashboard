// HCM document checklist, taken from the Enterprise Scan profile + the checklist LR.
// Matching is by folder NAME (case, spaces, punctuation and the "Trainig" typo are ignored),
// so it works regardless of which Part folder a document type lands in.

export const PARTS = ['A', 'B', 'C', 'D', 'E']

export const REQ_LABEL = {
  required: 'Required',
  optional: 'Optional',
  non_saudi: 'Non-Saudi only',
  saudi: 'Saudi only',
  married_saudi: 'Married Saudi only',
  driver: 'Drivers only',
  review: 'If applicable',
}

export const CHECKLIST = [
  // ---------- Part A ----------
  { part: 'A', name: 'Employee Contract', req: 'required' },
  { part: 'A', name: 'Code of Conduct', req: 'required' },
  { part: 'A', name: "Disclosure of relatives' form", req: 'required' },
  { part: 'A', name: 'Job Description', req: 'required' },
  { part: 'A', name: 'Evacuation party from last of work', req: 'required' },
  { part: 'A', name: 'Medical Check-up', req: 'required' },
  { part: 'A', name: 'Security Clearance Certificate', req: 'required' },
  { part: 'A', name: 'Employment Offer', req: 'required' },
  { part: 'A', name: 'Employment Approval Forms', req: 'required' },
  { part: 'A', name: 'GOSI report', req: 'required' },
  { part: 'A', name: 'Educational Qualifications', req: 'required' },
  { part: 'A', name: 'Training Cores', req: 'required' },
  { part: 'A', name: 'Clearance from all previous employers (Optional)', req: 'optional' },
  { part: 'A', name: 'Interview Evaluation forms', req: 'required' },
  { part: 'A', name: 'CV', req: 'required' },

  // ---------- Part B ----------
  { part: 'B', name: 'Bank IBAN number', req: 'required' },
  { part: 'B', name: 'Copy of Valid Saudi ID/Iqama', req: 'required' },
  { part: 'B', name: 'Copy of valid passport (for non-saudi)', req: 'non_saudi' },
  { part: 'B', name: 'Work Visa (for non-saudi)', req: 'non_saudi' },
  { part: 'B', name: 'Copy of valid driving license (for drivers)', req: 'driver' },
  { part: 'B', name: 'Copy of Saudi Family Card (For Saudis the married)', req: 'married_saudi' },
  { part: 'B', name: 'Copy parents id (for Saudi only)', req: 'saudi' },
  { part: 'B', name: 'Copy of family (For Non-Saudi)', req: 'non_saudi' },
  { part: 'B', name: 'Other Documents (optional)', req: 'optional' },
  { part: 'B', name: 'Photographs (4x3)', req: 'required' },

  // ---------- Part C / D / E ----------
  { part: 'C', name: 'Administrative decisions', req: 'review' },
  { part: 'D', name: 'Employee medical record', req: 'review' },
  { part: 'E', name: 'Employee Training record & performance evaluation', req: 'review' },
]

// "Copy of family (For Non-Saudi)" and "Copy of Family (for non Saudi)" both become "copyoffamilyfornonsaudi"
export function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/trainig/g, 'training')
    .replace(/[^a-z0-9]/g, '')
}

// folders = rows from the folder-details WebReport (level 0 = employee, 1 = Part, 2 = document type)
export function buildChecklist(folders) {
  const docTypeFolders = folders.filter((f) => f.level === 2)

  const byName = new Map()
  docTypeFolders.forEach((f) => {
    const key = norm(f.name)
    const prev = byName.get(key)
    byName.set(key, prev ? { ...prev, totalDocs: prev.totalDocs + f.totalDocs } : f)
  })

  const rows = CHECKLIST.map((item) => {
    const folder = byName.get(norm(item.name))
    const count = folder ? folder.totalDocs : 0
    let status
    if (count > 0) status = 'found'
    else if (item.req === 'required') status = 'missing'
    else if (item.req === 'optional') status = 'optional'
    else status = 'conditional'
    return { ...item, count, folderId: folder?.folderId, status }
  })

  const known = new Set(CHECKLIST.map((i) => norm(i.name)))
  const extra = docTypeFolders.filter((f) => !known.has(norm(f.name)))

  const required = rows.filter((r) => r.req === 'required')
  const requiredFound = required.filter((r) => r.status === 'found').length

  return {
    rows,
    extra,
    requiredTotal: required.length,
    requiredFound,
    pct: required.length ? Math.round((requiredFound / required.length) * 100) : 0,
  }
}