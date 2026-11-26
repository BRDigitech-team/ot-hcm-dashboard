import { TrendingUp, TrendingDown, CalendarClock } from 'lucide-react'
import { num } from '../../lib/format'
import { Skeleton } from './Card'

// value: a number (formatted here, e.g. 2,160) or a ready-made string
// badge: { text, up }
// asOf: optional date line at the bottom, e.g. "As of 24 Nov 2026"
export default function KpiCard({ icon: Icon, label, value, hint, badge, asOf, highlight = false, loading = false }) {
  const shown = typeof value === 'number' ? num(value) : value

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl border p-5 transition-shadow hover:shadow-lg ${
        highlight
          ? 'border-transparent bg-gradient-to-br from-accent to-accent/75 text-accent-fg shadow-lg shadow-accent/25'
          : 'border-line bg-surface'
      }`}
    >
      {highlight && (
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
      )}

      <div className="relative flex items-start justify-between gap-3">
        <div className={`text-sm font-medium ${highlight ? 'text-accent-fg/85' : 'text-muted'}`}>{label}</div>
        {Icon && (
          <div
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
              highlight ? 'bg-white/15 text-accent-fg' : 'bg-accent-soft text-accent'
            }`}
          >
            <Icon size={17} />
          </div>
        )}
      </div>

      <div className="relative mt-3">
        {loading ? (
          <Skeleton className={`h-9 w-24 ${highlight ? 'bg-white/20' : ''}`} />
        ) : (
          <div className="text-3xl font-semibold tracking-tight tabular-nums">{shown}</div>
        )}
      </div>

      <div className="relative mt-2 flex flex-wrap items-center gap-2 text-xs">
        {badge && !loading && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
              highlight
                ? 'bg-white/15 text-accent-fg'
                : badge.up
                  ? 'bg-success/10 text-success'
                  : 'bg-danger/10 text-danger'
            }`}
          >
            {badge.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {badge.text}
          </span>
        )}
        {hint && <span className={highlight ? 'text-accent-fg/75' : 'text-muted'}>{hint}</span>}
      </div>

      {/* pushed to the bottom, so the date lines up across cards of different heights */}
      {asOf && (
        <div className="relative mt-auto pt-3">
          <div
            className={`flex items-center gap-1.5 border-t pt-2.5 text-[11px] ${
              highlight ? 'border-white/20 text-accent-fg/80' : 'border-line text-muted'
            }`}
          >
            <CalendarClock size={12} className="shrink-0" />
            {asOf}
          </div>
        </div>
      )}
    </div>
  )
}