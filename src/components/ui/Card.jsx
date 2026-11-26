import { Sparkles, AlertTriangle, Plug } from 'lucide-react'

export function Card({ className = '', children }) {
  return <div className={`rounded-2xl border border-line bg-surface ${className}`}>{children}</div>
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-3 p-5 pb-0">
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function ComingSoon({ title = 'Coming soon', note }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line p-10 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Sparkles size={22} />
      </div>
      <div className="font-medium">{title}</div>
      {note && <p className="max-w-sm text-sm text-muted">{note}</p>}
    </div>
  )
}

// error codes come from lib/api.js; message = a ready-made text (optional)
export function ErrorState({ error, message }) {
  const code = error?.message || ''
  const notConfigured = code === 'NOT_CONFIGURED'

  let note
  if (message) note = message
  else if (notConfigured) note = 'This data source is currently unavailable.'
  else if (code === 'SESSION_EXPIRED') note = 'Your session has expired. Please reload the page.'
  else if (code === 'INVALID_JSON') note = 'The data source returned invalid data.'
  else if (code.startsWith('HTTP_')) note = `The server returned an error (${code.slice(5)}).`
  else note = code

  return (
    <div className="flex flex-col items-center justify-center gap-2 p-8 text-center text-sm">
      <div
        className={`grid h-10 w-10 place-items-center rounded-xl ${
          notConfigured ? 'bg-accent-soft text-accent' : 'bg-danger/10 text-danger'
        }`}
      >
        {notConfigured ? <Plug size={18} /> : <AlertTriangle size={18} />}
      </div>
      <div className="font-medium">{notConfigured ? 'Data unavailable' : 'Could not load data'}</div>
      {note && <p className="max-w-xs text-xs text-muted">{note}</p>}
    </div>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-surface-2 ${className}`} />
}