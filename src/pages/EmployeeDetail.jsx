import { useMemo, useState } from 'react'
import { ArrowLeft, User, SearchX } from 'lucide-react'
import { useWR } from '../lib/useWR'
import { navigate } from '../lib/useHashRoute'
import { Card, CardHeader, ErrorState, Skeleton } from '../components/ui/Card'
import ProgressRing from '../components/ui/ProgressRing'
import {
  Stat,
  MissingToggle,
  ChecklistParts,
  DownloadChecklistButton,
  useEmployeeChecklist,
} from '../components/employee/EmployeeChecklist'

export default function EmployeeDetail({ route }) {
  const employeeId = route.param
  const emp = useWR('employees', { inputlabel1: '1', inputlabel2: '100000', inputlabel3: '-' })

  const employee = useMemo(
    () =>
      (emp.data?.items || [])
        .filter(Boolean)
        .find((e) => String(e.employeeId) === String(employeeId)),
    [emp.data, employeeId]
  )

  return (
    <div>
      <button
        onClick={() => navigate('/employees')}
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg"
      >
        <ArrowLeft size={16} /> All employees
      </button>

      {emp.error ? (
        <Card>
          <ErrorState error={emp.error} />
        </Card>
      ) : emp.loading ? (
        <div className="grid gap-4">
          <Skeleton className="h-44" />
          <Skeleton className="h-96" />
        </div>
      ) : !employee ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-surface-2 text-muted">
            <SearchX size={22} />
          </div>
          <div className="font-medium">Employee “{employeeId}” not found</div>
          <p className="max-w-sm text-sm text-muted">
            There is no employee folder with this ID in the HCM archive yet.
          </p>
          <button
            onClick={() => navigate('/employees')}
            className="mt-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-fg"
          >
            Browse employees
          </button>
        </Card>
      ) : (
        <EmployeeBody key={employee.folderId} employee={employee} />
      )}
    </div>
  )
}

function EmployeeBody({ employee }) {
  const data = useEmployeeChecklist(employee.folderId)
  const [onlyMissing, setOnlyMissing] = useState(false)
  const { loading, checklist } = data

  return (
    <div className="grid gap-4">
      {/* ---------- Header ---------- */}
      <Card className="relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-accent to-accent/70 text-accent-fg shadow-lg shadow-accent/30">
              <User size={28} />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted">Employee ID</div>
              <div className="text-2xl font-semibold">{employee.employeeId}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-8">
            <Stat label="Documents" value={Number(employee.docs) || 0} />
            <Stat
              label="Required archived"
              value={loading ? '…' : `${checklist.requiredFound}/${checklist.requiredTotal}`}
            />
            <ProgressRing value={loading ? 0 : checklist.pct} label="complete" size={110} />
          </div>
        </div>

        <div className="relative mt-5">
          <DownloadChecklistButton employeeId={employee.employeeId} data={data} />
        </div>
      </Card>

      {/* ---------- Checklist ---------- */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Document checklist</h2>
        <MissingToggle value={onlyMissing} onChange={setOnlyMissing} />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <ChecklistParts data={data} onlyMissing={onlyMissing} />
      </div>

      {checklist.extra.length > 0 && (
        <Card>
          <CardHeader title="Other folders" subtitle="Document types not in the HCM checklist" />
          <ul className="space-y-2 p-5 text-sm">
            {checklist.extra.map((f) => (
              <li key={f.folderId} className="flex items-center justify-between gap-3">
                <span className="truncate">{f.name}</span>
                <span className="text-muted tabular-nums">{f.totalDocs}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}