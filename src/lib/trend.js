import { pad, ymd } from './calendar'

// Labels (day / week / month names) are added by the Overview page.

const fmt = (d) => ymd(d.getFullYear(), d.getMonth() + 1, d.getDate())

function startOfToday() {
  const t = new Date()
  t.setHours(0, 0, 0, 0)
  return t
}

// WebReport rows -> Map('2026-06-08' => { docs, employees })
export function normalizeTrend(items) {
  const map = new Map()
  ;(items || []).filter(Boolean).forEach((r) => {
    map.set(String(r.date), { docs: Number(r.docs) || 0, employees: Number(r.employees) || 0 })
  })
  return map
}

// Last N days, missing days filled with 0
export function dailySeries(map, days = 30) {
  const today = startOfToday()
  const out = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const v = map.get(fmt(d))
    out.push({ key: fmt(d), date: d, docs: v?.docs || 0, employees: v?.employees || 0 })
  }
  return out
}

// Last N weeks (weeks start on Sunday)
export function weeklySeries(map, weeks = 26) {
  const today = startOfToday()
  const thisSunday = new Date(today)
  thisSunday.setDate(today.getDate() - today.getDay())

  const out = []
  for (let w = weeks - 1; w >= 0; w--) {
    const ws = new Date(thisSunday)
    ws.setDate(thisSunday.getDate() - w * 7)
    let docs = 0
    for (let k = 0; k < 7; k++) {
      const d = new Date(ws)
      d.setDate(ws.getDate() + k)
      docs += map.get(fmt(d))?.docs || 0
    }
    out.push({ key: fmt(ws), date: ws, docs })
  }
  return out
}

// Last N calendar months
export function monthlySeries(map, months = 12) {
  const t = new Date()
  const out = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(t.getFullYear(), t.getMonth() - i, 1)
    const prefix = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
    let docs = 0
    map.forEach((v, k) => {
      if (k.startsWith(prefix)) docs += v.docs
    })
    out.push({ key: prefix, date: d, docs })
  }
  return out
}

// This month vs last month
export function monthTotals(map) {
  const t = new Date()
  const cur = `${t.getFullYear()}-${pad(t.getMonth() + 1)}`
  const p = new Date(t.getFullYear(), t.getMonth() - 1, 1)
  const prev = `${p.getFullYear()}-${pad(p.getMonth() + 1)}`

  let thisMonth = 0
  let lastMonth = 0
  map.forEach((v, k) => {
    if (k.startsWith(cur)) thisMonth += v.docs
    else if (k.startsWith(prev)) lastMonth += v.docs
  })

  const change = lastMonth ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : null
  return { thisMonth, lastMonth, change }
}