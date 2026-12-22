import { useMemo, useState } from 'react'
import { Users, UserCheck, FileText, CalendarCheck, ArrowRight, Info } from 'lucide-react'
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
import { normalizeTrend, dailySeries, weeklySeries, monthlySeries, monthTotals } from '../lib/trend'
import { buildCompleteness } from '../lib/completeness'
import { num, pct, plural, formatDate, monthYear } from '../lib/format'
import { Card, CardHeader, ErrorState, Skeleton } from '../components/ui/Card'
import KpiCard from '../components/ui/KpiCard'

const DAYS = 30
const WEEKS = 26
const MONTHS = 12

const MODES = [
  { key: 'daily', label: 'Daily', subtitle: `Documents archived per day · last ${DAYS} days` },
  { key: 'weekly', label: 'Weekly', subtitle: `Documents archived per week · last ${WEEKS} weeks` },
  { key: 'monthly', label: 'Monthly', subtitle: `Documents archived per month · last ${MONTHS} months` },
]

const BANDS = [
  { min: 0, max: 24, color: 'var(--danger)' },
  { min: 25, max: 49, color: 'var(--warning)' },
  { min: 50, max: 74, color: 'var(--accent-2)' },
  { min: 75, max: 99, color: 'var(--accent)' },
  { min: 100, max: 100, color: 'var(--success)' },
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
      {mode === 'daily' && p.employees > 0 && (
        <div className="mt-0.5 flex items-center gap-2 text-muted">
          <span className="h-2 w-2 rounded-full bg-accent-2" />
          {plural(p.employees, 'employee')}
        </div>
      )}
    </div>
  )
}

function BandTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-xl">
      <div className="mb-1 font-medium">{p.label} complete</div>
      <div className="text-muted">{plural(p.count, 'employee')}</div>
    </div>
  )
}

export default function Overview() {
  const emp = useWR('employees', { inputlabel1: '1', inputlabel2: '100000', inputlabel3: '-' })
  const trend = useWR('trend')
  const all = useWR('allDocTypes')
  const [mode, setMode] = useState('daily')

  // this month's documents (same WebReport as the calendar) -> distinct employees archived this month
  const [now] = useState(() => new Date())
  const month = useWR('calendar', { inputlabel1: String(now.getFullYear()), inputlabel2: String(now.getMonth() + 1) })
  const employeesThisMonth = useMemo(
    () =>
      new Set(
        (month.data?.items || [])
          .filter(Boolean)
          .map((d) => String(d.employeeId))
          .filter((id) => /^\d+$/.test(id))
      ).size,
    [month.data]
  )

  // date lines on the tiles: "As of 24 Nov 2026" / "Till date: 1 Nov – 24 Nov 2026"
  const today = formatDate(now, { day: 'numeric', month: 'short', year: 'numeric' })
  const asOf = `As of ${today}`
  const tillDate = `Till date: ${formatDate(new Date(now.getFullYear(), now.getMonth(), 1), {
    day: 'numeric',
    month: 'short',
  })} – ${today}`

  /* ---------- employees & documents (employee folders only) ---------- */
  const employees = useMemo(
    () =>
      (emp.data?.items || [])
        .filter(Boolean)
        .filter((e) => /^\d+$/.test(String(e.employeeId)))
        .map((e) => ({ ...e, docs: Number(e.docs) || 0 })),
    [emp.data]
  )
  const totalDocuments = employees.reduce((s, e) => s + e.docs, 0)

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
    return dailySeries(trendMap, DAYS).map((p) => ({
      ...p,
      label: formatDate(p.date, { day: 'numeric', month: 'short' }),
      full: formatDate(p.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
    }))
  }, [trendMap, mode])

  const months = monthTotals(trendMap)
  const changeBadge =
    !trend.error && months.change !== null
      ? { text: `${pct(Math.abs(months.change))} vs last month`, up: months.change >= 0 }
      : undefined

  /* ---------- completeness ---------- */
  const completeness = useMemo(() => buildCompleteness(all.data?.items), [all.data])
  const bands = BANDS.map((b) => ({
    ...b,
    label: b.min === b.max ? pct(b.max) : `${b.min}–${pct(b.max)}`,
    count: completeness.filter((e) => e.pct >= b.min && e.pct <= b.max).length,
  }))

  const currentMode = MODES.find((m) => m.key === mode)

  return (
    <div className="grid gap-4">
      {/* ---------- KPI cards ---------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          highlight
          icon={Users}
          label="Employee files archived"
          value={employees.length}
          hint="Employee files digitized in OpenText"
          asOf={asOf}
          loading={emp.loading}
        />
        <KpiCard
          icon={UserCheck}
          label="Employee files archived this month"
          value={month.error ? '—' : employeesThisMonth}
          hint={`Employees with documents archived in ${monthYear(now.getFullYear(), now.getMonth() + 1)}`}
          asOf={tillDate}
          loading={month.loading}
        />
        <KpiCard
          icon={FileText}
          label="Documents archived"
          value={totalDocuments}
          hint="Total documents in the HCM archive"
          asOf={asOf}
          loading={emp.loading}
        />
        <KpiCard
          icon={CalendarCheck}
          label="Documents archived this month"
          value={months.thisMonth}
          badge={changeBadge}
          hint={`${num(months.lastMonth)} archived last month`}
          asOf={tillDate}
          loading={trend.loading}
        />
      </div>

      {/* ---------- Trend + completeness distribution ---------- */}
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
            title="Completeness distribution"
            subtitle="Employees grouped by how many required documents they have"
          />
          {all.error ? (
            <ErrorState error={all.error} />
          ) : all.loading ? (
            <div className="p-5">
              <Skeleton className="h-64" />
            </div>
          ) : (
            <div className="min-h-52 flex-1 px-2 pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={bands}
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
                  <Tooltip cursor={{ fill: 'var(--accent-soft)' }} content={<BandTooltip />} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={40}>
                    {bands.map((b) => (
                      <Cell key={b.min} fill={b.color} />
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
                This shows what was in each employee&apos;s paper file. If a document is missing here, it was not in
                the file we received.
              </span>
            </p>
            <button
              onClick={() => navigate('/missing')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-medium transition-colors hover:bg-surface-2"
            >
              View missing documents <ArrowRight size={15} />
            </button>
          </div>
        </Card>
      </div>
    </div>
  )
}