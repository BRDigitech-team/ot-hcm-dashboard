import { useState } from 'react'
import { Search, RefreshCw } from 'lucide-react'
import { navigate } from '../../lib/useHashRoute'
import { useIsFetching, refreshAll } from '../../lib/useWR'

export default function Topbar({ title, subtitle }) {
  const fetching = useIsFetching()
  const [search, setSearch] = useState('')

  const onSearch = (e) => {
    e.preventDefault()
    const value = search.trim()
    if (value) {
      navigate(`/employee/${encodeURIComponent(value)}`)
      setSearch('')
    }
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 pb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2">
        <form onSubmit={onSearch} className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee ID…"
            className="h-10 w-64 rounded-xl border border-line bg-surface pl-9 pr-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </form>

        <button
          onClick={refreshAll}
          title="Refresh data"
          className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-muted transition-colors hover:text-fg"
        >
          <RefreshCw size={16} className={fetching ? 'animate-spin' : ''} />
        </button>
      </div>
    </header>
  )
}