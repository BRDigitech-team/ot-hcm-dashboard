import { useMemo, useState } from 'react'
import { FileText, CalendarCheck, Hash, Copy, ArrowRight, Info } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useWR } from '../lib/useWR'
import { navigate } from '../lib/useHashRoute'
import { normalizeTrend, dailySeries, weeklySeries, monthlySeries, yearlySeries, monthTotals } from '../lib/trend'
import { reportNumber, reportRows } from '../lib/reports'
import { num, pct, plural, formatDate, monthYear } from '../lib/format'
import { Card, CardHeader, ErrorState, Skeleton } from '../components/ui/Card'
import KpiCard from '../components/ui/KpiCard'

const DAYS = 30
const WEEKS = 26
const MONTHS = 12
const YEARS = 5

const MODES = [
  { key: 'daily', label: 'Daily', subtitle: `Documents archived per day · last ${DAYS} days` },
  { key: 'weekly', label: 'Weekly', subtitle: `Documents archived per week · last ${WEEKS} weeks` },
  { key: 'monthly', label: 'Monthly', subtitle: `Documents archived per month · last ${MONTHS} months` },
  { key: 'yearly', label: 'Yearly', subtitle: `Documents archived per year · last ${YEARS} years` },
]

const STATUS_BANDS = [
  { key: 'Unique', color: 'var(--success)' },
  { key: 'Duplicate', color: 'var(--warning)' },
]

function TrendTooltip({ active, payload, mode }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-xl">
      <div className="mb-1 font-medium">{p.full}</div>
      <div className="flex items-center gap-2 text-muted">
        <span className="h-2 w-2 rounded-full bg-accent" />
        {plural(p.docs, 'document')}
      </div>
      {mode === 'daily' && p.fileIds > 0 && (
        <div className="mt-0.5 flex items-center gap-2 text-muted">
          <span className="h-2 w-2 rounded-full bg-accent-2" />
          {plural(p.fileIds, 'unique File ID')}
        </div>
      )}
    </div>
  )
}

function StatusTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-xl">
      <div className="mb-1 font-medium">{p.label} File IDs</div>
      <div className="text-muted">{plural(p.count, 'File ID')}</div>
    </div>
  )
}

export default function Overview() {
  const totals = useWR('totalDocuments')
  const monthly = useWR('monthlyDocuments')
  const duplicates = useWR('duplicateDetection')
  const trend = useWR('archivingTrend')
  const [mode, setMode] = useState('daily')

  const [now] = useState(() => new Date())

  // date lines on the tiles: "As of 24 Nov 2026" / "Till date: 1 Nov – 24 Nov 2026"
  const today = formatDate(now, { day: 'numeric', month: 'short', year: 'numeric' })
  const asOf = `As of ${today}`
  const tillDate = `Till date: ${formatDate(new Date(now.getFullYear(), now.getMonth(), 1), {
    day: 'numeric',
    month: 'short',
  })} – ${today}`

  const totalArchived = reportNumber(totals.data, ['totalDocuments', 'TotalDocuments', 'TotalDocumentCount'])
  const monthArchived = reportNumber(monthly.data, ['monthlyDocuments', 'MonthlyDocuments', 'MonthlyDocumentCount'])
  const totalFileIds = reportNumber(duplicates.data, ['totalUniqueFileIds', 'TotalUniqueFileIds', 'UniqueFileIds'])
  const monthFileIds = reportNumber(duplicates.data, [
    'thisMonthUniqueFileIds',
    'ThisMonthUniqueFileIds',
    'MonthlyUniqueFileIds',
  ])

  /* ---------- trend ---------- */
  const trendMap = useMemo(() => normalizeTrend(trend.data?.items), [trend.data])
  const series = useMemo(() => {
    if (mode === 'weekly') {
      return weeklySeries(trendMap, WEEKS).map((p) => ({
        ...p,
        label: formatDate(p.date, { day: 'numeric', month: 'short' }),
        full: `Week of ${formatDate(p.date, { day: 'numeric', month: 'short', year: 'numeric' })}`,
      }))
    }
    if (mode === 'monthly') {
      return monthlySeries(trendMap, MONTHS).map((p) => ({
        ...p,
        label: formatDate(p.date, { month: 'short' }),
        full: monthYear(p.date.getFullYear(), p.date.getMonth() + 1),
      }))
    }
    if (mode === 'yearly') {
      return yearlySeries(trendMap, YEARS).map((p) => ({
        ...p,
        label: String(p.date.getFullYear()),
        full: String(p.date.getFullYear()),
      }))
    }
    return dailySeries(trendMap, DAYS).map((p) => ({
      ...p,
      label: formatDate(p.date, { day: 'numeric', month: 'short' }),
      full: formatDate(p.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
    }))
  }, [trendMap, mode])

  const months = monthTotals(trendMap)
  const changeBadge =
    !monthly.error && !trend.error && months.change !== null
      ? { text: `${pct(Math.abs(months.change))} vs last month`, up: months.change >= 0 }
      : undefined

  /* ---------- File ID status ---------- */
  const fileIdRows = useMemo(
    () =>
      reportRows(duplicates.data).map((r) => ({
        fileId: String(r.fileId || r.FileID || r.FileId || ''),
        status: String(r.status || r.Status || (Number(r.totalFolders || r.TotalFolders) > 1 ? 'Duplicate' : 'Unique')),
      })),
    [duplicates.data]
  )
  const statusBands = STATUS_BANDS.map((b) => ({
    ...b,
    label: b.key,
    count: fileIdRows.filter((r) => r.status.toLowerCase() === b.key.toLowerCase()).length,
  }))

  const currentMode = MODES.find((m) => m.key === mode)

  return (
    <div className="grid gap-4">
      {/* ---------- KPI cards ---------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          highlight
          icon={FileText}
          label="Total Archived Document"
          value={totals.error ? '—' : totalArchived}
          hint="Archived documents with a File ID across the DCC folder tree"
          asOf={asOf}
          loading={totals.loading}
        />
        <KpiCard
          icon={CalendarCheck}
          label="Total Archived Document this month"
          value={monthly.error ? '—' : monthArchived}
          badge={changeBadge}
          hint={`Documents with a File ID archived in ${monthYear(now.getFullYear(), now.getMonth() + 1)}`}
          asOf={tillDate}
          loading={monthly.loading}
        />
        <KpiCard
          icon={Hash}
          label="Total File ID"
          value={duplicates.error ? '—' : totalFileIds}
          hint="Distinct File IDs after UPPER(TRIM(FileID))"
          asOf={asOf}
          loading={duplicates.loading}
        />
        <KpiCard
          icon={Copy}
          label="Total File ID this month"
          value={duplicates.error ? '—' : monthFileIds}
          hint={`Unique File IDs archived in ${monthYear(now.getFullYear(), now.getMonth() + 1)}`}
          asOf={tillDate}
          loading={duplicates.loading}
        />
      </div>

      {/* ---------- Trend + File ID status ---------- */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Archiving trend"
            subtitle={currentMode.subtitle}
            action={
              <div className="flex gap-1 rounded-xl border border-line bg-bg p-1 text-xs">
                {MODES.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setMode(m.key)}
                    className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                      mode === m.key ? 'bg-accent text-accent-fg' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            }
          />
          {trend.error ? (
            <ErrorState error={trend.error} />
          ) : trend.loading ? (
            <div className="p-5">
              <Skeleton className="h-72" />
            </div>
          ) : (
            <div className="h-80 px-2 pb-4 pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={series}
                  margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                    tick={{ fill: 'var(--muted)', fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => num(v)}
                    tick={{ fill: 'var(--muted)', fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ stroke: 'var(--accent)', strokeDasharray: '4 4' }}
                    content={<TrendTooltip mode={mode} />}
                  />
                  <Area
                    type="monotone"
                    dataKey="docs"
                    stroke="var(--accent)"
                    strokeWidth={2.5}
                    fill="url(#trendFill)"
                    activeDot={{ r: 5, fill: 'var(--accent)', stroke: 'var(--surface)', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="flex flex-col">
          <CardHeader
            title="File ID status"
            subtitle="Unique File IDs grouped by whether they appear in more than one folder"
          />
          {duplicates.error ? (
            <ErrorState error={duplicates.error} />
          ) : duplicates.loading ? (
            <div className="p-5">
              <Skeleton className="h-64" />
            </div>
          ) : (
            <div className="min-h-52 flex-1 px-2 pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusBands}
                  margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                  <XAxis
                    dataKey="label"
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
                  <Tooltip cursor={{ fill: 'var(--accent-soft)' }} content={<StatusTooltip />} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={40}>
                    {statusBands.map((b) => (
                      <Cell key={b.key} fill={b.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="p-5 pt-2">
            <p className="mb-3 flex gap-2 rounded-xl bg-surface-2 px-3 py-2 text-[11px] leading-snug text-muted">
              <Info size={13} className="mt-px shrink-0" />
              <span>
                File IDs are normalized with UPPER(TRIM(FileID)), so values such as test and TEST count as the same ID.
              </span>
            </p>
            <button
              onClick={() => navigate('/fileids')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-medium transition-colors hover:bg-surface-2"
            >
              View File ID mapping <ArrowRight size={15} />
            </button>
          </div>
        </Card>
      </div>
    </div>
  )
}
