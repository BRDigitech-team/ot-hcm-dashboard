import { useMemo, useState } from 'react'
import { UserX, FileWarning, Calculator, Search } from 'lucide-react'
import { useWR } from '../lib/useWR'
import { CHECKLIST } from '../lib/checklist'
import { buildCompleteness, summarize } from '../lib/completeness'
import { num, dec, pct, plural } from '../lib/format'
import { Card, CardHeader, ErrorState, Skeleton } from '../components/ui/Card'
import KpiCard from '../components/ui/KpiCard'
import { EmployeeChecklistModal } from '../components/employee/EmployeeChecklist'

const REQUIRED = CHECKLIST.filter((c) => c.req === 'required')

function barColor(pct) {
  if (pct === 100) return 'bg-success'
  if (pct >= 75) return 'bg-accent'
  if (pct >= 50) return 'bg-accent-2'
  if (pct >= 25) return 'bg-warning'
  return 'bg-danger'
}

export default function MissingDocs() {
  const res = useWR('allDocTypes')
  const [search, setSearch] = useState('')
  const [incompleteOnly, setIncompleteOnly] = useState(true)
  const [modalEmployee, setModalEmployee] = useState(null)

  const employees = useMemo(() => buildCompleteness(res.data?.items), [res.data])
  const sum = summarize(employees)
  const avgMissing = sum.incomplete ? sum.totalMissing / sum.incomplete : 0

  const missingByType = useMemo(
    () =>
      REQUIRED.map((x) => ({
        name: x.name,
        part: x.part,
        count: employees.filter((e) => e.missing.some((m) => m.name === x.name)).length,
      }))
        .filter((x) => x.count > 0)
        .sort((a, b) => b.count - a.count),
    [employees]
  )
  const maxMissing = Math.max(1, ...missingByType.map((m) => m.count))

  const list = useMemo(() => {
    const q = search.trim()
    return employees
      .filter((e) => (!incompleteOnly || e.pct < 100) && (!q || e.employeeId.includes(q)))
      .sort((a, b) => a.pct - b.pct || b.missingCount - a.missingCount)
  }, [employees, search, incompleteOnly])

  if (res.error) {
    return (
      <Card>
        <ErrorState error={res.error} />
      </Card>
    )
  }

  return (
    <div className="grid gap-4">
      {/* ---------- KPIs ---------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          highlight
          icon={UserX}
          label="Incomplete employees"
          value={sum.incomplete}
          hint={`Out of ${plural(sum.total, 'employee')}`}
          loading={res.loading}
        />
        <KpiCard
          icon={FileWarning}
          label="Missing required documents"
          value={sum.totalMissing}
          hint="Across all employees"
          loading={res.loading}
        />
        <KpiCard
          icon={Calculator}
          label="Avg missing per employee"
          value={dec(avgMissing)}
          hint="For employees with missing documents"
          loading={res.loading}
        />
      </div>

      {/* ---------- Most commonly missing ---------- */}
      <Card>
        <CardHeader
          title="Most commonly missing"
          subtitle="Required document types, by number of employees missing them"
        />
        <div className="grid grid-cols-1 gap-x-10 gap-y-4 p-5 lg:grid-cols-2">
          {res.loading ? (
            [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-8" />)
          ) : missingByType.length === 0 ? (
            <p className="py-6 text-sm text-muted">No required documents are missing.</p>
          ) : (
            missingByType.slice(0, 10).map((m) => (
              <div key={m.name}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded-md bg-surface-2 px-1.5 py-0.5 text-[10px] font-semibold text-muted">
                      {m.part}
                    </span>
                    <span className="truncate">{m.name}</span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">
                    {num(m.count)}
                    <span className="font-normal text-muted">
                      {' '}
                      · {pct(Math.round((m.count / Math.max(1, sum.total)) * 100))}
                    </span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-2">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-danger to-warning transition-all duration-700"
                    style={{ width: `${(m.count / maxMissing) * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* ---------- Employees table ---------- */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <div>
            <h3 className="text-base font-semibold">Employees by completeness</h3>
            <p className="mt-0.5 text-xs text-muted">
              Lowest completeness first · click an employee to view and download their checklist
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Employee ID…"
                className="h-9 w-44 rounded-xl border border-line bg-bg pl-9 pr-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </div>
            <div className="flex gap-1 rounded-xl border border-line bg-bg p-1 text-xs">
              {[
                { key: true, label: 'Incomplete only' },
                { key: false, label: 'All' },
              ].map((o) => (
                <button
                  key={String(o.key)}
                  onClick={() => setIncompleteOnly(o.key)}
                  className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                    incompleteOnly === o.key ? 'bg-accent text-accent-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-h-[560px] overflow-auto px-4">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10 bg-surface">
              <tr className="text-left text-xs text-muted">
                <th className="px-3 py-3 font-medium">Employee ID</th>
                <th className="px-3 py-3 font-medium">Completeness</th>
                <th className="px-3 py-3 font-medium">Required</th>
                <th className="px-3 py-3 font-medium">Missing</th>
              </tr>
            </thead>
            <tbody>
              {res.loading ? (
                [0, 1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan={4} className="px-3 py-2.5">
                      <Skeleton className="h-8" />
                    </td>
                  </tr>
                ))
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-12 text-center text-muted">
                    {incompleteOnly ? 'All employees are complete.' : 'No employees match your search.'}
                  </td>
                </tr>
              ) : (
                list.map((e) => (
                  <tr
                    key={e.employeeId}
                    onClick={() => setModalEmployee({ employeeId: e.employeeId, folderId: e.folderId })}
                    className="cursor-pointer border-t border-line transition-colors hover:bg-surface-2"
                  >
                    <td className="px-3 py-3 font-medium">{e.employeeId}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-32 rounded-full bg-surface-2">
                          <div className={`h-2 rounded-full ${barColor(e.pct)}`} style={{ width: `${e.pct}%` }} />
                        </div>
                        <span className="w-10 tabular-nums">{pct(e.pct)}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      {e.checklist.requiredFound}/{e.checklist.requiredTotal}
                    </td>
                    <td className="px-3 py-3">
                      {e.missingCount === 0 ? (
                        <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
                          Complete
                        </span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1">
                          {e.missing.slice(0, 2).map((m) => (
                            <span
                              key={m.name}
                              className="max-w-[200px] truncate rounded-md bg-danger/10 px-2 py-0.5 text-xs text-danger"
                            >
                              {m.name}
                            </span>
                          ))}
                          {e.missingCount > 2 && (
                            <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">
                              +{e.missingCount - 2}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <EmployeeChecklistModal employee={modalEmployee} onClose={() => setModalEmployee(null)} />
    </div>
  )
}