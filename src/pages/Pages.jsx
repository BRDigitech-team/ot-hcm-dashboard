import { useMemo, useState } from 'react'
import {
  Files,
  Users,
  FileText,
  Calculator,
  Clock,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ListChecks,
  FileSpreadsheet,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useWR } from '../lib/useWR'
import { navigate } from '../lib/useHashRoute'
import { downloadPagesReport } from '../lib/pagesReport'
import { num, dec, pct, plural, formatDate, partLabel } from '../lib/format'
import { Card, CardHeader, ComingSoon, ErrorState, Skeleton } from '../components/ui/Card'
import KpiCard from '../components/ui/KpiCard'
import ChecklistPreviewModal from '../components/employee/ChecklistPreviewModal'

const TOP = 15

function EmpTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-xl">
      <div className="mb-1 font-medium">Employee {label}</div>
      <div className="flex items-center gap-2 text-muted">
        <span className="h-2 w-2 rounded-full bg-accent" />
        {plural(p.pages, 'page')} · {plural(p.docs, 'document')}
      </div>
    </div>
  )
}

function SortHeader({ label, sortKey, sort, onSort }) {
  const active = sort.key === sortKey
  const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <button
      onClick={() => onSort(sortKey)}
      className={`inline-flex items-center gap-1.5 transition-colors hover:text-fg ${active ? 'text-fg' : ''}`}
    >
      {label}
      <Icon size={13} />
    </button>
  )
}

export default function Pages() {
  const res = useWR('pages')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState({ key: 'pages', dir: 'desc' })
  const [preview, setPreview] = useState(null)
  const [exporting, setExporting] = useState(false)
  const [exportFailed, setExportFailed] = useState(false)

  /* ---------- data ---------- */
  const documents = useMemo(
    () =>
      (res.data?.documents || [])
        .filter((d) => d && Number.isFinite(Number(d.pages)))
        .map((d) => ({
          ...d,
          employeeId: String(d.employeeId),
          part: String(d.part || ''),
          docType: String(d.docType || ''),
          name: String(d.name || ''),
          pages: Number(d.pages),
        })),
    [res.data]
  )
  const generatedAt = res.data?.generatedAt
  const updated = generatedAt
    ? formatDate(generatedAt, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : ''

  const totalPages = documents.reduce((s, d) => s + d.pages, 0)

  const employees = useMemo(() => {
    const map = new Map()
    documents.forEach((d) => {
      const e = map.get(d.employeeId) || {
        employeeId: d.employeeId,
        folderId: d.employeeFolderId,
        docs: 0,
        pages: 0,
        largest: null,
      }
      e.docs += 1
      e.pages += d.pages
      if (!e.largest || d.pages > e.largest.pages) e.largest = d
      map.set(d.employeeId, e)
    })
    return [...map.values()]
  }, [documents])

  const byType = useMemo(() => {
    const map = new Map()
    documents.forEach((d) => {
      const x = map.get(d.docType) || { name: d.docType, docs: 0, pages: 0 }
      x.docs += 1
      x.pages += d.pages
      map.set(d.docType, x)
    })
    return [...map.values()].sort((a, b) => b.pages - a.pages)
  }, [documents])

  const byPart = useMemo(() => {
    const map = new Map()
    documents.forEach((d) => map.set(d.part, (map.get(d.part) || 0) + d.pages))
    return [...map.entries()].map(([name, pages]) => ({ name, pages })).sort((a, b) => a.name.localeCompare(b.name))
  }, [documents])

  const topEmployees = [...employees].sort((a, b) => b.pages - a.pages).slice(0, TOP)
  const maxType = Math.max(1, ...byType.map((x) => x.pages))
  const maxPart = Math.max(1, ...byPart.map((p) => p.pages))
  const maxEmp = Math.max(1, ...employees.map((e) => e.pages))

  const rows = useMemo(() => {
    const q = search.trim()
    const list = employees.filter((e) => !q || e.employeeId.includes(q))
    return [...list].sort((a, b) => {
      let r
      if (sort.key === 'docs') r = a.docs - b.docs
      else if (sort.key === 'pages') r = a.pages - b.pages
      else if (sort.key === 'avg') r = a.pages / a.docs - b.pages / b.docs
      else r = Number(a.employeeId) - Number(b.employeeId)
      return sort.dir === 'asc' ? r : -r
    })
  }, [employees, search, sort])

  const toggleSort = (key) =>
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'employeeId' ? 'asc' : 'desc' }
    )

  const exportReport = async () => {
    setExporting(true)
    setExportFailed(false)
    try {
      await downloadPagesReport(documents, generatedAt)
    } catch (e) {
      console.error(e)
      setExportFailed(true)
    } finally {
      setExporting(false)
    }
  }

  /* ---------- states ---------- */
  if (res.error && res.error.message !== 'NOT_CONFIGURED') {
    return (
      <Card>
        <ErrorState error={res.error} />
      </Card>
    )
  }

  if (!res.loading && documents.length === 0) {
    return (
      <Card className="p-6">
        <ComingSoon
          title="Page counts are not available yet"
          note="Page counts are published weekly. They will appear here after the next update."
        />
      </Card>
    )
  }

  return (
    <div className="grid gap-4">
      {updated && (
        <div className="flex items-center gap-2 text-xs text-muted">
          <Clock size={14} /> Last updated {updated}
        </div>
      )}

      {/* ---------- KPIs ---------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          highlight
          icon={Files}
          label="Pages scanned"
          value={totalPages}
          hint="Exact count across all archived PDFs"
          loading={res.loading}
        />
        <KpiCard
          icon={FileText}
          label="Documents"
          value={documents.length}
          hint="PDFs counted"
          loading={res.loading}
        />
        <KpiCard
          icon={Users}
          label="Avg pages per employee"
          value={employees.length ? Math.round(totalPages / employees.length) : 0}
          hint={plural(employees.length, 'employee')}
          loading={res.loading}
        />
        <KpiCard
          icon={Calculator}
          label="Avg pages per document"
          value={dec(documents.length ? totalPages / documents.length : 0)}
          hint="Across all document types"
          loading={res.loading}
        />
      </div>

      {/* ---------- per employee + per part ---------- */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Pages per employee" subtitle={`Top ${TOP} · click a bar to open the employee`} />
          {res.loading ? (
            <div className="p-5">
              <Skeleton className="h-64" />
            </div>
          ) : (
            <div className="h-72 px-2 pb-4 pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topEmployees} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pagesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={1} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.35} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                  <XAxis
                    dataKey="employeeId"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'var(--muted)', fontSize: 11 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => num(v)}
                    tick={{ fill: 'var(--muted)', fontSize: 11 }}
                  />
                  <Tooltip cursor={{ fill: 'var(--accent-soft)' }} content={<EmpTooltip />} />
                  <Bar
                    dataKey="pages"
                    fill="url(#pagesFill)"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={36}
                    className="cursor-pointer"
                    onClick={(d) => navigate(`/employee/${d.payload?.employeeId ?? d.employeeId}`)}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Pages by part" subtitle="Share of all scanned pages" />
          <div className="space-y-4 p-5">
            {res.loading ? (
              <Skeleton className="h-48" />
            ) : (
              byPart.map((p) => (
                <div key={p.name}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span>{partLabel(p.name)}</span>
                    <span className="font-medium tabular-nums">
                      {num(p.pages)}
                      <span className="font-normal text-muted">
                        {' '}
                        · {pct(Math.round((p.pages / Math.max(1, totalPages)) * 100))}
                      </span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-2">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-accent to-accent-2 transition-all duration-700"
                      style={{ width: `${(p.pages / maxPart) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* ---------- per document type ---------- */}
      <Card>
        <CardHeader title="Pages by document type" subtitle="Which documents make up most of the scanned paper" />
        <div className="grid grid-cols-1 gap-x-10 gap-y-4 p-5 lg:grid-cols-2">
          {res.loading
            ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-8" />)
            : byType.map((x) => (
                <div key={x.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="truncate">{x.name}</span>
                    <span className="shrink-0 font-medium tabular-nums">
                      {num(x.pages)}
                      <span className="font-normal text-muted"> · {plural(x.docs, 'doc')}</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-2">
                    <div
                      className="h-2 rounded-full bg-accent transition-all duration-700"
                      style={{ width: `${(x.pages / maxType) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
        </div>
      </Card>

      {/* ---------- employee table ---------- */}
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
              placeholder="Filter by employee ID…"
              className="h-9 w-56 rounded-xl border border-line bg-bg pl-9 pr-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </div>
          <button
            onClick={exportReport}
            disabled={exporting || res.loading || !documents.length}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-accent px-3.5 text-sm font-medium text-accent-fg shadow-md shadow-accent/25 transition hover:opacity-90 disabled:opacity-50"
          >
            <FileSpreadsheet size={15} />
            {exporting ? 'Preparing…' : exportFailed ? 'Export failed, try again' : 'Pages report'}
          </button>
        </div>

        <div className="max-h-[560px] overflow-auto px-4">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10 bg-surface">
              <tr className="text-left text-xs text-muted">
                <th className="px-3 py-3 font-medium">
                  <SortHeader label="Employee ID" sortKey="employeeId" sort={sort} onSort={toggleSort} />
                </th>
                <th className="px-3 py-3 font-medium">
                  <SortHeader label="Documents" sortKey="docs" sort={sort} onSort={toggleSort} />
                </th>
                <th className="px-3 py-3 font-medium">
                  <SortHeader label="Pages" sortKey="pages" sort={sort} onSort={toggleSort} />
                </th>
                <th className="px-3 py-3 font-medium">
                  <SortHeader label="Avg / document" sortKey="avg" sort={sort} onSort={toggleSort} />
                </th>
                <th className="px-3 py-3 font-medium">Largest document</th>
                <th className="px-3 py-3 text-right font-medium">Checklist</th>
              </tr>
            </thead>
            <tbody>
              {res.loading ? (
                [0, 1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-3 py-2.5">
                      <Skeleton className="h-8" />
                    </td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-12 text-center text-muted">
                    No employees match your search.
                  </td>
                </tr>
              ) : (
                rows.map((e) => (
                  <tr
                    key={e.employeeId}
                    onClick={() => navigate(`/employee/${e.employeeId}`)}
                    className="cursor-pointer border-t border-line transition-colors hover:bg-surface-2"
                  >
                    <td className="px-3 py-3 font-medium">{e.employeeId}</td>
                    <td className="px-3 py-3 tabular-nums">{num(e.docs)}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-10 font-medium tabular-nums">{num(e.pages)}</span>
                        <div className="h-1.5 w-28 rounded-full bg-surface-2">
                          <div
                            className="h-1.5 rounded-full bg-accent"
                            style={{ width: `${(e.pages / maxEmp) * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 tabular-nums text-muted">{dec(e.pages / e.docs)}</td>
                    <td className="px-3 py-3 text-muted">
                      <span className="text-fg">{e.largest.docType}</span> · {plural(e.largest.pages, 'page')}
                    </td>
                    <td className="px-3 py-3 text-right">
                      {e.folderId ? (
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation()
                            setPreview({ employeeId: e.employeeId, folderId: e.folderId })
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-accent/60 hover:bg-accent-soft hover:text-accent"
                        >
                          <ListChecks size={14} />
                          View checklist
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ChecklistPreviewModal employee={preview} onClose={() => setPreview(null)} />
    </div>
  )
}