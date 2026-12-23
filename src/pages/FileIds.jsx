import { useEffect, useMemo, useState } from 'react'
import { Search, ChevronLeft, ChevronRight, FolderOpen } from 'lucide-react'
import { useWR } from '../lib/useWR'
import { reportRows } from '../lib/reports'
import { num } from '../lib/format'
import { Card, ErrorState, Skeleton } from '../components/ui/Card'
import Modal from '../components/ui/Modal'

const PAGE_SIZE = 15

function readRows(data) {
  return reportRows(data).map((r) => {
    const folders = Array.isArray(r.folders)
      ? r.folders.map(String)
      : String(r.folderNames || r.FolderNames || r.folders || '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
    const totalFolders = Number(r.totalFolders || r.TotalFolders) || folders.length
    const status = String(r.status || r.Status || (totalFolders > 1 ? 'Duplicate' : 'Unique'))
    return {
      fileId: String(r.fileId || r.FileID || r.FileId || ''),
      totalFolders,
      folderNames: folders.join(', ') || String(r.folderNames || r.FolderNames || ''),
      folders,
      status,
    }
  })
}

export default function FileIds({ route }) {
  const res = useWR('duplicateDetection')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState(route?.param || '')
  const [query, setQuery] = useState(route?.param || '')
  const [statusFilter, setStatusFilter] = useState('all')
  const [openRow, setOpenRow] = useState(null)

  useEffect(() => {
    const id = setTimeout(() => {
      setQuery(search.replace(/['"\\;%]/g, '').trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(id)
  }, [search])

  const all = useMemo(() => readRows(res.data), [res.data])
  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return all.filter((r) => {
      const statusOk = statusFilter === 'all' || r.status.toLowerCase() === statusFilter
      const searchOk = !q || r.fileId.toLowerCase().includes(q) || r.folderNames.toLowerCase().includes(q)
      return statusOk && searchOk
    })
  }, [all, query, statusFilter])

  const total = filtered.length
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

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
              placeholder="Search by File ID or folder…"
              className="h-9 w-72 rounded-xl border border-line bg-bg pl-9 pr-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            className="h-9 rounded-xl border border-line bg-bg px-3 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
          >
            <option value="all">All statuses</option>
            <option value="duplicate">Duplicate</option>
            <option value="unique">Unique</option>
          </select>
        </div>

        {res.error ? (
          <ErrorState error={res.error} />
        ) : (
          <div className="overflow-x-auto px-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="px-3 py-3 font-medium">File ID</th>
                  <th className="px-3 py-3 font-medium">Total folders</th>
                  <th className="px-3 py-3 font-medium">Folder names</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 text-right font-medium">Folders</th>
                </tr>
              </thead>
              <tbody>
                {res.loading ? (
                  [0, 1, 2, 3, 4, 5].map((i) => (
                    <tr key={i}>
                      <td colSpan={5} className="px-3 py-2.5">
                        <Skeleton className="h-8" />
                      </td>
                    </tr>
                  ))
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-12 text-center text-muted">
                      {query ? 'No File IDs match your search.' : 'No File IDs found.'}
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.fileId} className="border-t border-line transition-colors hover:bg-surface-2">
                      <td className="px-3 py-3 font-medium">{r.fileId}</td>
                      <td className="px-3 py-3 tabular-nums">{num(r.totalFolders)}</td>
                      <td className="max-w-[360px] truncate px-3 py-3 text-muted">{r.folderNames || '—'}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            r.status.toLowerCase() === 'duplicate'
                              ? 'bg-warning/10 text-warning'
                              : 'bg-success/10 text-success'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          onClick={() => setOpenRow(r)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-accent/60 hover:bg-accent-soft hover:text-accent"
                        >
                          <FolderOpen size={14} />
                          View folders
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
              {' · sorted by folder count'}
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

      <Modal
        open={!!openRow}
        onClose={() => setOpenRow(null)}
        title={openRow ? `File ID ${openRow.fileId}` : 'Folders'}
        subtitle={openRow ? `${openRow.status} · ${num(openRow.totalFolders)} folder${openRow.totalFolders === 1 ? '' : 's'}` : ''}
        width="max-w-lg"
      >
        <ul className="grid gap-2">
          {(openRow?.folders || []).map((name) => (
            <li key={name} className="rounded-xl border border-line bg-bg/40 px-3 py-2 text-sm">
              {name}
            </li>
          ))}
        </ul>
      </Modal>
    </>
  )
}
