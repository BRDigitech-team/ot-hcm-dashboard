// Date helpers for the calendar

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const pad = (n) => String(n).padStart(2, '0')

// month is 1–12
export const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`

export function todayYMD() {
  const t = new Date()
  return ymd(t.getFullYear(), t.getMonth() + 1, t.getDate())
}

// Saudi weekend: Friday (5) and Saturday (6)
export const isWeekend = (dow) => dow === 5 || dow === 6

// Cells for a month grid starting on Sunday; empty cells are null
export function monthGrid(year, month) {
  const startDow = new Date(year, month - 1, 1).getDay()
  const days = new Date(year, month, 0).getDate()
  const cells = []
  for (let i = 0; i < startDow; i++) cells.push(null)
  for (let d = 1; d <= days; d++) {
    cells.push({ day: d, date: ymd(year, month, d), dow: (startDow + d - 1) % 7 })
  }
  while (cells.length % 7) cells.push(null)
  return cells
}

// Working days (Sun–Thu) in the month, only counted up to today for the current month
export function workingDaysElapsed(year, month) {
  const now = new Date()
  const days = new Date(year, month, 0).getDate()
  const isCurrent = now.getFullYear() === year && now.getMonth() + 1 === month
  const isFuture = new Date(year, month - 1, 1) > now
  if (isFuture) return 0
  const last = isCurrent ? now.getDate() : days
  let count = 0
  for (let d = 1; d <= last; d++) {
    if (!isWeekend(new Date(year, month - 1, d).getDay())) count++
  }
  return count
}