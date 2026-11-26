import { useMemo, useState } from 'react'
import { CircleCheck, CircleX, CircleHelp, CircleMinus, Maximize2, FileDown, ChevronDown } from 'lucide-react'
import { useWR } from '../../lib/useWR'
import { navigate } from '../../lib/useHashRoute'
import { buildChecklist, PARTS, REQ_LABEL } from '../../lib/checklist'
import { downloadChecklistDocx } from '../../lib/checklistDocx'
import { num, plural } from '../../lib/format'
import { Card, ErrorState, Skeleton } from '../ui/Card'
import ProgressRing from '../ui/ProgressRing'
import Modal from '../ui/Modal'

export const STATUS = {
  found: { label: 'Archived', icon: CircleCheck, cls: 'text-success', pill: 'bg-success/10 text-success' },
  missing: { label: 'Missing', icon: CircleX, cls: 'text-danger', pill: 'bg-danger/10 text-danger' },
  conditional: {
    label: 'Check if applicable',
    icon: CircleHelp,
    cls: 'text-warning',
    pill: 'bg-warning/10 text-warning',
  },
  optional: { label: 'Optional', icon: CircleMinus, cls: 'text-muted', pill: 'bg-surface-2 text-muted' },
}

/* ---------- data hook ---------- */
export function useEmployeeChecklist(folderId) {
  const details = useWR('folderDetails', { inputlabel1: String(folderId) })

  const folders = useMemo(
    () =>
      (details.data?.items || []).filter(Boolean).map((f) => ({
        ...f,
        name: String(f.name),
        level: Number(f.level),
        directDocs: Number(f.directDocs) || 0,
        totalDocs: Number(f.totalDocs) || 0,
      })),
    [details.data]
  )

  const checklist = useMemo(() => buildChecklist(folders), [folders])

  const counts = useMemo(() => {
    const c = { found: 0, missing: 0, conditional: 0, optional: 0 }
    checklist.rows.forEach((r) => c[r.status]++)
    return c
  }, [checklist])

  const totalDocs = folders.find((f) => f.level === 0)?.totalDocs ?? 0

  return { loading: details.loading, error: details.error, folders, checklist, counts, totalDocs }
}

/* ---------- small pieces ---------- */
// value: a number (formatted, e.g. 2,160) or a ready-made string
export function Stat({ label, value }) {
  return (
    <div>
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{typeof value === 'number' ? num(value) : value}</div>
    </div>
  )
}

export function MissingToggle({ value, onChange }) {
  return (
    <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 text-xs">
      {[
        { key: false, label: 'All' },
        { key: true, label: 'Missing only' },
      ].map((o) => (
        <button
          key={String(o.key)}
          onClick={() => onChange(o.key)}
          className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
            value === o.key ? 'bg-accent text-accent-fg' : 'text-muted hover:text-fg'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function DownloadChecklistButton({ employeeId, data }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const onClick = async () => {
    setBusy(true)
    setFailed(false)
    try {
      await downloadChecklistDocx({ employeeId, rows: data.checklist.rows })
    } catch (e) {
      console.error(e)
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      onClick={onClick}
      disabled={data.loading || !!data.error || busy}
      title="Download the filled checklist (Word)"
      className="inline-flex items-center gap-2 rounded-xl bg-accent px-3.5 py-2 text-sm font-medium text-accent-fg shadow-md shadow-accent/25 transition hover:opacity-90 disabled:opacity-50"
    >
      <FileDown size={15} />
      {busy ? 'Preparing…' : failed ? 'Download failed, try again' : 'Download checklist'}
    </button>
  )
}

/* ---------- checklist cards grouped by Part ---------- */
// collapsible: each Part is an accordion, all closed at first (used in the popup)
export function ChecklistParts({ data, onlyMissing, collapsible = false }) {
  const { checklist, counts, loading, error } = data

  if (error) {
    return (
      <Card>
        <ErrorState error={error} />
      </Card>
    )
  }

  if (loading) {
    return (
      <>
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </>
    )
  }

  return (
    <>
      {PARTS.map((p) => {
        const all = checklist.rows.filter((r) => r.part === p)
        const items = onlyMissing ? all.filter((r) => r.status === 'missing') : all
        if (!items.length) return null
        return <PartCard key={p} part={p} all={all} items={items} collapsible={collapsible} />
      })}

      {onlyMissing && counts.missing === 0 && (
        <Card className="p-10 text-center text-sm text-muted">No required documents are missing for this employee.</Card>
      )}
    </>
  )
}

function PartCard({ part, all, items, collapsible }) {
  const [open, setOpen] = useState(!collapsible)
  const found = all.filter((r) => r.status === 'found').length
  const missing = all.filter((r) => r.status === 'missing').length
  const expanded = !collapsible || open

  const header = (
    <>
      <div className="flex items-center gap-3">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-sm font-semibold text-accent-fg">
          {part}
        </div>
        <div className="text-left">
          <div className="font-semibold">Part {part}</div>
          <div className="text-xs text-muted">{plural(all.length, 'document type')}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {missing > 0 && (
          <span className="rounded-full bg-danger/10 px-2.5 py-1 text-xs font-medium text-danger">
            {missing} missing
          </span>
        )}
        <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-medium tabular-nums">
          {found}/{all.length} archived
        </span>
        {collapsible && (
          <ChevronDown size={18} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
        )}
      </div>
    </>
  )

  const headerCls = `flex w-full items-center justify-between gap-3 bg-surface-2 px-5 py-4 ${
    expanded ? 'border-b border-line' : ''
  }`

  return (
    <Card className="overflow-hidden">
      {collapsible ? (
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={`${headerCls} transition-colors hover:bg-accent-soft`}
        >
          {header}
        </button>
      ) : (
        <div className={headerCls}>{header}</div>
      )}

      {expanded && (
        <ul className="divide-y divide-line">
          {items.map((r) => {
            const s = STATUS[r.status]
            const Icon = s.icon
            return (
              <li key={r.name} className="flex items-center gap-3 px-5 py-3 text-sm">
                <Icon size={18} className={`shrink-0 ${s.cls}`} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{r.name}</div>
                  <div className="text-xs text-muted">{REQ_LABEL[r.req]}</div>
                </div>
                {r.count > 0 && (
                  <span className="rounded-lg bg-surface-2 px-2 py-0.5 text-xs tabular-nums">
                    {plural(r.count, 'doc')}
                  </span>
                )}
                <span className={`hidden rounded-full px-2.5 py-1 text-xs font-medium sm:inline ${s.pill}`}>
                  {s.label}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

/* ---------- popup modal ---------- */
// employee = { employeeId, folderId }
export function EmployeeChecklistModal({ employee, onClose }) {
  return (
    <Modal
      open={!!employee}
      onClose={onClose}
      title={employee ? `Employee ${employee.employeeId}` : ''}
      subtitle="Document checklist"
      actions={
        employee && (
          <button
            onClick={() => {
              onClose()
              navigate(`/employee/${employee.employeeId}`)
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium transition-colors hover:bg-surface-2"
          >
            <Maximize2 size={13} />
            Open full page
          </button>
        )
      }
    >
      {employee && <ModalBody key={employee.folderId} employee={employee} />}
    </Modal>
  )
}

function ModalBody({ employee }) {
  const data = useEmployeeChecklist(employee.folderId)
  const [onlyMissing, setOnlyMissing] = useState(false)
  const { loading, checklist, totalDocs } = data

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-8 rounded-2xl border border-line bg-surface-2/50 p-5">
        <ProgressRing value={loading ? 0 : checklist.pct} size={92} stroke={8} label="complete" />
        <Stat label="Documents" value={loading ? '…' : totalDocs} />
        <Stat
          label="Required archived"
          value={loading ? '…' : `${checklist.requiredFound}/${checklist.requiredTotal}`}
        />
        <div className="ml-auto">
          <DownloadChecklistButton employeeId={employee.employeeId} data={data} />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Document checklist</h3>
        <MissingToggle value={onlyMissing} onChange={setOnlyMissing} />
      </div>

      <div className="grid gap-3">
        <ChecklistParts data={data} onlyMissing={onlyMissing} collapsible />
      </div>
    </div>
  )
}