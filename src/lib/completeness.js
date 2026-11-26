import { buildChecklist } from './checklist'

// Rows from the "Missing Docs" WebReport -> one checklist result per employee.
// Non-employee folders (names that aren't numbers) are skipped.
export function buildCompleteness(items) {
  const map = new Map()
  ;(items || []).filter(Boolean).forEach((r) => {
    const id = String(r.employeeId)
    if (!/^\d+$/.test(id)) return
    if (!map.has(id)) map.set(id, { employeeId: id, folderId: r.employeeFolderId, folders: [] })
    if (r.docType) {
      map.get(id).folders.push({
        level: 2,
        name: String(r.docType),
        totalDocs: Number(r.docs) || 0,
        folderId: r.docTypeFolderId,
      })
    }
  })

  return [...map.values()].map((e) => {
    const checklist = buildChecklist(e.folders)
    const missing = checklist.rows.filter((r) => r.status === 'missing')
    return {
      employeeId: e.employeeId,
      folderId: e.folderId,
      checklist,
      pct: checklist.pct,
      missing,
      missingCount: missing.length,
    }
  })
}

export function summarize(list) {
  const total = list.length
  const complete = list.filter((e) => e.pct === 100).length
  return {
    total,
    complete,
    incomplete: total - complete,
    avgPct: total ? Math.round(list.reduce((s, e) => s + e.pct, 0) / total) : 0,
    totalMissing: list.reduce((s, e) => s + e.missingCount, 0),
  }
}