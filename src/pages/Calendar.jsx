import { useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  FileText,
  Users,
  Search,
  X,
  User,
  ListChecks,
  Inbox,
} from 'lucide-react'
import { useWR } from '../lib/useWR'
import { WEEKDAYS, ymd, todayYMD, isWeekend, monthGrid } from '../lib/calendar'
import { num, plural, formatDate, monthYear, partLabel, partLetter } from '../lib/format'
import { Card, ErrorState, Skeleton } from '../components/ui/Card'
import KpiCard from '../components/ui/KpiCard'
import { EmployeeChecklistModal } from '../components/employee/EmployeeChecklist'

// Heatmap background for a day cell: stronger accent = more documents
function heat(ratio) {
  const pct = Math.round(12 + ratio * 68)
  return `color-mix(in srgb, var(--accent) ${pct}%, transparent)`
}

const selectCls =
  'h-9 rounded-xl border border-line bg-bg px-3 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20'

export default function Calendar() {
  const now = new Date()
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() + 1 })
  const [selected, setSelected] = useState(todayYMD())
  const [partFilter, setPartFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [empSearch, setEmpSearch] = useState('')
  const [modalEmployee, setModalEmployee] = useState(null)

  const cal = useWR('calendar', { inputlabel1: String(ym.y), inputlabel2: String(ym.m) })

  /* ---------- data ---------- */
  const allDocs = useMemo(
    () =>
      (cal.data?.items || []).filter(Boolean).map((d) => ({
        ...d,
        employeeId: String(d.employeeId),
        part: String(d.part),
        docType: String(d.docType),
      })),
    [cal.data]
  )

  const partOptions = useMemo(() => [...new Set(allDocs.map((d) => d.part))].sort(), [allDocs])
  const typeOptions = useMemo(() => [...new Set(allDocs.map((d) => d.docType))].sort(), [allDocs])

  const docs = useMemo(() => {
    const q = empSearch.trim()
    return allDocs.filter(
      (d) =>
        (partFilter === 'all' || d.part === partFilter) &&
        (typeFilter === 'all' || d.docType === typeFilter) &&
        (!q || d.employeeId.includes(q))
    )
  }, [allDocs, partFilter, typeFilter, empSearch])

  const byDay = useMemo(() => {
    const map = new Map()
    docs.forEach((d) => {
      if (!map.has(d.date)) map.set(d.date, [])
      map.get(d.date).push(d)
    })
    return map
  }, [docs])

  const maxDay = Math.max(1, ...[...byDay.values()].map((a) => a.length))
  const cells = monthGrid(ym.y, ym.m)
  const today = todayYMD()

  const selectedDocs = byDay.get(selected) || []
  const employeesThisMonth = new Set(docs.map((d) => d.employeeId)).size

  // tile wording: the month shown, and the period it covers (up to today for the current month)
  const monthName = monthYear(ym.y, ym.m)
  const isCurrentMonth = ym.y === now.getFullYear() && ym.m === now.getMonth() + 1
  const lastDay = isCurrentMonth ? now.getDate() : new Date(ym.y, ym.m, 0).getDate()
  const period = isCurrentMonth ? `1 – ${lastDay} ${monthName} (till date)` : `1 – ${lastDay} ${monthName}`

  // one card per employee archived on the selected day, most documents first
  const agenda = useMemo(() => {
    const map = new Map()
    selectedDocs.forEach((d) => {
      if (!map.has(d.employeeId)) {
        map.set(d.employeeId, { employeeId: d.employeeId, folderId: d.employeeFolderId, docs: [] })
      }
      map.get(d.employeeId).docs.push(d)
    })
    return [...map.values()].sort((a, b) => b.docs.length - a.docs.length)
  }, [selectedDocs])

  /* ---------- navigation ---------- */
  const goMonth = (delta) => {
    let m = ym.m + delta
    let y = ym.y
    if (m < 1) {
      m = 12
      y--
    }
    if (m > 12) {
      m = 1
      y++
    }
    setYm({ y, m })
    setSelected(ymd(y, m, 1))
  }

  const goToday = () => {
    const d = new Date()
    setYm({ y: d.getFullYear(), m: d.getMonth() + 1 })
    setSelected(todayYMD())
  }

  const hasFilters = partFilter !== 'all' || typeFilter !== 'all' || empSearch.trim()
  const clearFilters = () => {
    setPartFilter('all')
    setTypeFilter('all')
    setEmpSearch('')
  }

  return (
    <div className="grid gap-4">
      {/* ---------- KPI strip ---------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <KpiCard
          highlight
          icon={FileText}
          label={`Documents archived in ${monthName}`}
          value={docs.length}
          hint={hasFilters ? 'Only documents matching the filters below' : 'Documents digitized in OpenText this month'}
          asOf={period}
          loading={cal.loading}
        />
        <KpiCard
          icon={Users}
          label={`Employee files archived in ${monthName}`}
          value={employeesThisMonth}
          hint={
            hasFilters
              ? 'Only employee files matching the filters below'
              : 'Employee files with at least one document digitized this month'
          }
          asOf={period}
          loading={cal.loading}
        />
      </div>

      {/* ---------- Filters ---------- */}
      <Card className="flex flex-wrap items-center gap-2 p-3">
        <select value={partFilter} onChange={(e) => setPartFilter(e.target.value)} className={selectCls}>
          <option value="all">All parts</option>
          {partOptions.map((p) => (
            <option key={p} value={p}>
              {partLabel(p)}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className={`${selectCls} max-w-xs`}
        >
          <option value="all">All document types</option>
          {typeOptions.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>

        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={empSearch}
            onChange={(e) => setEmpSearch(e.target.value)}
            placeholder="Employee ID…"
            className={`${selectCls} w-44 pl-9`}
          />
        </div>

        {hasFilters && (
          <button
            onClick={clearFilters}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <X size={14} /> Clear
          </button>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* ---------- Calendar grid ---------- */}
        <Card className="p-5 xl:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => goMonth(-1)}
                title="Previous month"
                className="grid h-9 w-9 place-items-center rounded-xl border border-line transition-colors hover:bg-surface-2"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => goMonth(1)}
                title="Next month"
                className="grid h-9 w-9 place-items-center rounded-xl border border-line transition-colors hover:bg-surface-2"
              >
                <ChevronRight size={16} />
              </button>
              <h2 className="ml-2 text-lg font-semibold">{monthYear(ym.y, ym.m)}</h2>
            </div>

            <button
              onClick={goToday}
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-accent px-3.5 text-sm font-medium text-accent-fg shadow-md shadow-accent/25 transition hover:opacity-90"
            >
              <CalendarDays size={15} /> Today
            </button>
          </div>

          {cal.error ? (
            <ErrorState error={cal.error} />
          ) : (
            <>
              <div className="mb-2 grid grid-cols-7 gap-2">
                {WEEKDAYS.map((w, i) => (
                  <div
                    key={w}
                    className={`text-center text-xs font-medium uppercase tracking-wider ${
                      isWeekend(i) ? 'text-muted/60' : 'text-muted'
                    }`}
                  >
                    {w}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {cells.map((c, i) => {
                  if (!c) return <div key={`e${i}`} className="h-20" />

                  if (cal.loading) return <Skeleton key={c.date} className="h-20" />

                  const count = byDay.get(c.date)?.length || 0
                  const ratio = count / maxDay
                  const strong = ratio > 0.55
                  const isSel = c.date === selected
                  const isToday = c.date === today
                  const weekend = isWeekend(c.dow)

                  return (
                    <button
                      key={c.date}
                      onClick={() => setSelected(c.date)}
                      style={count ? { background: heat(ratio) } : undefined}
                      className={`relative flex h-20 flex-col rounded-xl border p-2 text-left transition hover:-translate-y-0.5 ${
                        isSel ? 'border-accent ring-2 ring-accent/40' : 'border-line hover:border-accent/50'
                      } ${!count && weekend ? 'bg-surface-2/60' : ''}`}
                    >
                      <span
                        className={`text-xs font-medium ${
                          isToday
                            ? 'grid h-6 w-6 place-items-center rounded-full bg-accent text-accent-fg'
                            : strong
                              ? 'text-white'
                              : weekend
                                ? 'text-muted'
                                : ''
                        }`}
                      >
                        {c.day}
                      </span>
                      {count > 0 && (
                        <span className={`mt-auto text-lg font-semibold tabular-nums ${strong ? 'text-white' : ''}`}>
                          {num(count)}
                          <span className="ml-1 text-[10px] font-normal opacity-75">docs</span>
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 text-xs text-muted">
                Less
                {[0.1, 0.35, 0.6, 0.85, 1].map((r) => (
                  <span key={r} className="h-3.5 w-3.5 rounded" style={{ background: heat(r) }} />
                ))}
                More
              </div>
            </>
          )}
        </Card>

        {/* ---------- Day agenda ---------- */}
        <Card className="flex flex-col p-5 xl:sticky xl:top-6 xl:max-h-[calc(100vh-3rem)] xl:self-start">
          <div className="mb-4 flex items-center gap-3">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-accent to-accent/70 text-xl font-semibold text-accent-fg shadow-lg shadow-accent/25">
              {Number(selected.slice(8, 10))}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium uppercase tracking-wider text-muted">Day agenda</div>
              <div className="truncate font-semibold">
                {formatDate(selected, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
              <div className="text-xs text-muted">
                {cal.loading
                  ? 'Loading…'
                  : `${plural(selectedDocs.length, 'doc')} · ${plural(agenda.length, 'employee')}`}
              </div>
            </div>
          </div>

          {/* many employees on one day: the list scrolls inside the card */}
          <div className="-mr-2 flex-1 space-y-3 overflow-y-auto pr-2">
            {cal.loading ? (
              [0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)
            ) : agenda.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-surface-2">
                  <Inbox size={20} />
                </div>
                No documents archived on this day.
              </div>
            ) : (
              agenda.map((g) => (
                <AgendaEmployee
                  key={g.employeeId}
                  group={g}
                  onOpen={() => setModalEmployee({ employeeId: g.employeeId, folderId: g.folderId })}
                />
              ))
            )}
          </div>
        </Card>
      </div>

      <EmployeeChecklistModal employee={modalEmployee} onClose={() => setModalEmployee(null)} />
    </div>
  )
}

/* ---------- one employee in the day agenda ---------- */
function AgendaEmployee({ group, onOpen }) {
  const parts = [...new Set(group.docs.map((d) => partLetter(d.part)))].sort()

  return (
    <div className="rounded-xl border border-line bg-bg/40 p-3">
      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
          <User size={16} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium">{group.employeeId}</div>
          <div className="text-xs text-muted">{plural(group.docs.length, 'document')} archived</div>
        </div>
        <div className="flex gap-1">
          {parts.map((p) => (
            <span key={p} className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[10px] font-semibold text-muted">
              {p}
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={onOpen}
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-accent/60 hover:bg-accent-soft hover:text-accent"
      >
        <ListChecks size={14} />
        View checklist
      </button>
    </div>
  )
}