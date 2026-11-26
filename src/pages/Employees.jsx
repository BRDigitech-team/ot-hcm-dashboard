import { useEffect, useMemo, useState } from 'react'
import { Search, ChevronLeft, ChevronRight, FileSpreadsheet, ListChecks } from 'lucide-react'
import { useWR } from '../lib/useWR'
import { fetchWR } from '../lib/api'
import { navigate } from '../lib/useHashRoute'
import { buildCompleteness } from '../lib/completeness'
import { downloadEmployeesReport } from '../lib/employeesReport'
import { num, pct } from '../lib/format'
import { Card, ErrorState, Skeleton } from '../components/ui/Card'
import ChecklistPreviewModal from '../components/employee/ChecklistPreviewModal'

const PAGE_SIZE = 15
const NO_SEARCH = '-' // sent when the search box is empty (the LiveReport needs a value for %3)

function barColor(pct) {
  if (pct === 100) return 'bg-success'
  if (pct >= 75) return 'bg-accent'
  if (pct >= 50) return 'bg-accent-2'
  if (pct >= 25) return 'bg-warning'
  return 'bg-danger'
}

// one page of employees from the "HCM Employees Page JSON" WebReport
function readPage(data) {
  const items = (data?.items || []).filter(Boolean).map((e) => {
    const employeeId = String(e.employeeId)
    const name = String(e.name ?? '').trim()
    return {
      folderId: e.folderId,
      employeeId,
      // the LiveReport falls back to the ID when a file has no name
      name: name && name !== employeeId ? name : '',
      docs: Number(e.docs) || 0,
      totalRows: Number(e.totalRows) || 0,
    }
  })
  return { items, total: items[0]?.totalRows || 0 }
}

// every employee, page by page (used only by the Excel report)
async function fetchAllEmployees() {
  const all = []
  for (let page = 1; page <= 500; page++) {
    const { items, total } = readPage(
      await fetchWR('employeesPage', { inputlabel1: String(page), inputlabel2: '100', inputlabel3: NO_SEARCH })
    )
    all.push(...items)
    if (!items.length || all.length >= total) break
  }
  return all
}

export default function Employees() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState(null)
  const [exporting, setExporting] = useState(false)
  const [exportFailed, setExportFailed] = useState(false)

  // search runs on the server, 400 ms after the user stops typing
  useEffect(() => {
    const id = setTimeout(() => {
      setQuery(search.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(id)
  }, [search])

  const res = useWR('employeesPage', {
    inputlabel1: String(page),
    inputlabel2: String(PAGE_SIZE),
    inputlabel3: query || NO_SEARCH,
  })
  const all = useWR('allDocTypes')

  const { items, total } = useMemo(() => readPage(res.data), [res.data])

  const completeness = useMemo(
    () => new Map(buildCompleteness(all.data?.items).map((e) => [e.employeeId, e])),
    [all.data]
  )

  const rows = items.map((e) => {
    const c = completeness.get(e.employeeId)
    return { ...e, pct: c ? c.pct : null, completeness: c }
  })

  const maxDocs = Math.max(1, ...rows.map((e) => e.docs))
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const current = Math.min(page, pages)

  const exportReport = async () => {
    setExporting(true)
    setExportFailed(false)
    try {
      const people = await fetchAllEmployees()
      const reportRows = people
        .map((e) => ({ e, c: completeness.get(e.employeeId) }))
        .filter(({ c }) => c)
        .map(({ e, c }) => ({
          employeeId: e.employeeId,
          name: e.name,
          docs: e.docs,
          checklist: c.checklist,
          pct: c.pct,
          missing: c.missing,
        }))
      await downloadEmployeesReport(reportRows)
    } catch (err) {
      console.error(err)
      setExportFailed(true)
    } finally {
      setExporting(false)
    }
  }

  return (
    <>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by employee ID or name…"
              className="h-9 w-72 rounded-xl border border-line bg-bg pl-9 pr-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <button
            onClick={exportReport}
            disabled={exporting || all.loading || !!all.error || !total}
            title="Download an Excel report of missing documents for all employees"
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-accent px-3.5 text-sm font-medium text-accent-fg shadow-md shadow-accent/25 transition hover:opacity-90 disabled:opacity-50"
          >
            <FileSpreadsheet size={15} />
            {exporting ? 'Preparing…' : exportFailed ? 'Export failed, try again' : 'Missing docs report'}
          </button>
        </div>

        {res.error ? (
          <ErrorState error={res.error} />
        ) : (
          <div className="overflow-x-auto px-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="px-3 py-3 font-medium">Employee ID</th>
                  <th className="px-3 py-3 font-medium">Employee name</th>
                  <th className="px-3 py-3 font-medium">Documents</th>
                  <th className="px-3 py-3 font-medium">Completeness</th>
                  <th className="px-3 py-3 font-medium">Required archived</th>
                  <th className="px-3 py-3 text-right font-medium">Checklist</th>
                </tr>
              </thead>
              <tbody>
                {res.loading ? (
                  [0, 1, 2, 3, 4, 5].map((i) => (
                    <tr key={i}>
                      <td colSpan={6} className="px-3 py-2.5">
                        <Skeleton className="h-8" />
                      </td>
                    </tr>
                  ))
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-12 text-center text-muted">
                      {query ? 'No employees match your search.' : 'No employees found.'}
                    </td>
                  </tr>
                ) : (
                  rows.map((e) => (
                    <tr
                      key={e.folderId}
                      onClick={() => navigate(`/employee/${e.employeeId}`)}
                      className="cursor-pointer border-t border-line transition-colors hover:bg-surface-2"
                    >
                      <td className="px-3 py-3 font-medium">{e.employeeId}</td>
                      <td className="max-w-[260px] truncate px-3 py-3">
                        {e.name || <span className="text-muted">—</span>}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <span className="w-7 tabular-nums">{num(e.docs)}</span>
                          <div className="h-1.5 w-24 rounded-full bg-surface-2">
                            <div
                              className="h-1.5 rounded-full bg-accent"
                              style={{ width: `${(e.docs / maxDocs) * 100}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {e.pct === null ? (
                          <span className="text-muted">{all.loading ? '…' : '—'}</span>
                        ) : (
                          <div className="flex items-center gap-3">
                            <div className="h-2 w-24 rounded-full bg-surface-2">
                              <div
                                className={`h-2 rounded-full ${barColor(e.pct)}`}
                                style={{ width: `${e.pct}%` }}
                              />
                            </div>
                            <span className="w-10 tabular-nums">{pct(e.pct)}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 tabular-nums text-muted">
                        {e.completeness
                          ? `${e.completeness.checklist.requiredFound}/${e.completeness.checklist.requiredTotal}`
                          : '—'}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation()
                            setPreview({ employeeId: e.employeeId, folderId: e.folderId, name: e.name })
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-accent/60 hover:bg-accent-soft hover:text-accent"
                        >
                          <ListChecks size={14} />
                          View checklist
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {!res.error && total > 0 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-3 text-xs text-muted">
            <span>
              Showing {num((current - 1) * PAGE_SIZE + 1)}–{num(Math.min(current * PAGE_SIZE, total))} of {num(total)}
              {' · sorted by name'}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(current - 1)}
                disabled={current === 1 || res.loading}
                title="Previous page"
                className="grid h-8 w-8 place-items-center rounded-lg border border-line transition-colors hover:bg-surface-2 disabled:opacity-40"
              >
                <ChevronLeft size={15} />
              </button>
              <span className="px-2 tabular-nums">
                {num(current)} / {num(pages)}
              </span>
              <button
                onClick={() => setPage(current + 1)}
                disabled={current === pages || res.loading}
                title="Next page"
                className="grid h-8 w-8 place-items-center rounded-lg border border-line transition-colors hover:bg-surface-2 disabled:opacity-40"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </Card>

      <ChecklistPreviewModal employee={preview} onClose={() => setPreview(null)} />
    </>
  )
}