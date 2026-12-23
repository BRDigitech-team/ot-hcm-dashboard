import { useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  FileText,
  Hash,
  Inbox,
} from 'lucide-react'
import { useWR } from '../lib/useWR'
import { WEEKDAYS, ymd, todayYMD, isWeekend, monthGrid } from '../lib/calendar'
import { normalizeTrend } from '../lib/trend'
import { reportRows } from '../lib/reports'
import { num, plural, formatDate, monthYear } from '../lib/format'
import { Card, ErrorState, Skeleton } from '../components/ui/Card'
import KpiCard from '../components/ui/KpiCard'

const PAGE_SIZE = 15

// Heatmap background for a day cell: stronger accent = more documents
function heat(ratio) {
  const pct = Math.round(12 + ratio * 68)
  return `color-mix(in srgb, var(--accent) ${pct}%, transparent)`
}

export default function Calendar() {
  const now = new Date()
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() + 1 })
  const [selected, setSelected] = useState(todayYMD())
  const [page, setPage] = useState(1)

  const trend = useWR('archivingTrend')
  const agendaRes = useWR('archivedDocuments', {
    SelectedDate: selected,
    PageNumber: String(page),
    PageSize: String(PAGE_SIZE),
  })

  /* ---------- data ---------- */
  const trendMap = useMemo(() => normalizeTrend(trend.data?.items), [trend.data])

  const monthPrefix = `${ym.y}-${String(ym.m).padStart(2, '0')}`
  const monthDocs = useMemo(() => {
    let docs = 0
    let days = 0
    trendMap.forEach((v, date) => {
      if (date.startsWith(monthPrefix) && v.docs > 0) {
        docs += v.docs
        days += 1
      }
    })
    return { docs, days }
  }, [trendMap, monthPrefix])

  const maxDay = Math.max(
    1,
    ...[...trendMap.entries()].filter(([date]) => date.startsWith(monthPrefix)).map(([, v]) => v.docs)
  )
  const cells = monthGrid(ym.y, ym.m)
  const today = todayYMD()
  const selectedCount = trendMap.get(selected)?.docs || 0

  const agenda = useMemo(
    () =>
      reportRows(agendaRes.data).map((d) => ({
        docId: d.docId || d.DocId || d.DataID,
        name: String(d.name || d.Name || d.DocumentName || ''),
        fileId: String(d.fileId || d.FileID || d.FileId || ''),
        folderName: String(d.folderName || d.FolderName || d.folder || ''),
        date: String(d.date || d.Date || selected),
        time: String(d.time || d.Time || ''),
        title: String(d.title || d.Title || ''),
        totalRows: Number(d.totalRows || d.TotalRows) || 0,
      })),
    [agendaRes.data, selected]
  )
  const totalRows = agenda[0]?.totalRows || selectedCount
  const pages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE))
  const current = Math.min(page, pages)

  // tile wording: the month shown, and the period it covers (up to today for the current month)
  const monthName = monthYear(ym.y, ym.m)
  const isCurrentMonth = ym.y === now.getFullYear() && ym.m === now.getMonth() + 1
  const lastDay = isCurrentMonth ? now.getDate() : new Date(ym.y, ym.m, 0).getDate()
  const period = isCurrentMonth ? `1 – ${lastDay} ${monthName} (till date)` : `1 – ${lastDay} ${monthName}`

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
    setPage(1)
  }

  const goToday = () => {
    const d = new Date()
    setYm({ y: d.getFullYear(), m: d.getMonth() + 1 })
    setSelected(todayYMD())
    setPage(1)
  }

  const selectDay = (date) => {
    setSelected(date)
    setPage(1)
  }

  return (
    <div className="grid gap-4">
      {/* ---------- KPI strip ---------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <KpiCard
          highlight
          icon={FileText}
          label={`Documents archived in ${monthName}`}
          value={trend.error ? '—' : monthDocs.docs}
          hint="Date-wise counts from the archiving trend report"
          asOf={period}
          loading={trend.loading}
        />
        <KpiCard
          icon={Hash}
          label={`Days with archived documents in ${monthName}`}
          value={trend.error ? '—' : monthDocs.days}
          hint="Days in this month that have at least one archived document"
          asOf={period}
          loading={trend.loading}
        />
      </div>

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

          {trend.error ? (
            <ErrorState error={trend.error} />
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

                  if (trend.loading) return <Skeleton key={c.date} className="h-20" />

                  const count = trendMap.get(c.date)?.docs || 0
                  const ratio = count / maxDay
                  const strong = ratio > 0.55
                  const isSel = c.date === selected
                  const isToday = c.date === today
                  const weekend = isWeekend(c.dow)

                  return (
                    <button
                      key={c.date}
                      onClick={() => selectDay(c.date)}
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
                {agendaRes.loading ? 'Loading…' : plural(totalRows, 'doc')}
              </div>
            </div>
          </div>

          <div className="-mr-2 flex-1 space-y-3 overflow-y-auto pr-2">
            {agendaRes.error ? (
              <ErrorState error={agendaRes.error} />
            ) : agendaRes.loading ? (
              [0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)
            ) : agenda.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-surface-2">
                  <Inbox size={20} />
                </div>
                No documents archived on this day.
              </div>
            ) : (
              agenda.map((d) => (
                <div key={d.docId} className="rounded-xl border border-line bg-bg/40 p-3">
                  <div className="truncate font-medium">{d.name || d.title || `Document ${d.docId}`}</div>
                  <div className="mt-1 text-xs text-muted">
                    {d.fileId ? `File ID ${d.fileId}` : 'No File ID'}
                    {d.folderName ? ` · ${d.folderName}` : ''}
                    {d.time ? ` · ${d.time}` : ''}
                  </div>
                </div>
              ))
            )}
          </div>

          {!agendaRes.error && totalRows > PAGE_SIZE && (
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
              <span>
                Page {num(current)} / {num(pages)}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(current - 1)}
                  disabled={current === 1 || agendaRes.loading}
                  title="Previous page"
                  className="grid h-8 w-8 place-items-center rounded-lg border border-line transition-colors hover:bg-surface-2 disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  onClick={() => setPage(current + 1)}
                  disabled={current === pages || agendaRes.loading}
                  title="Next page"
                  className="grid h-8 w-8 place-items-center rounded-lg border border-line transition-colors hover:bg-surface-2 disabled:opacity-40"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
