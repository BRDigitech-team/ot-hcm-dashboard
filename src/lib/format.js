// Number and date formatting used across the dashboard (English, en-GB)

const LOCALE = 'en-GB'

// 2160 -> "2,160"
export function num(value) {
  const v = Number(value)
  return Number.isFinite(v) ? v.toLocaleString(LOCALE) : String(value ?? '')
}

// 59 -> "59%"
export function pct(value) {
  return `${Math.round(Number(value) || 0)}%`
}

// plural(1, 'document') -> "1 document", plural(3, 'document') -> "3 documents"
export function plural(count, word, pluralWord = `${word}s`) {
  return `${num(count)} ${Number(count) === 1 ? word : pluralWord}`
}

// accepts a Date, an ISO string or 'YYYY-MM-DD'
function parseDate(value) {
  if (value instanceof Date) return value
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number)
    return new Date(y, m - 1, d)
  }
  return new Date(value)
}

export function formatDate(value, opts) {
  const d = parseDate(value)
  if (isNaN(d)) return ''
  return new Intl.DateTimeFormat(LOCALE, opts).format(d)
}

// (2026, 11) -> "November 2026"
export function monthYear(year, month) {
  return formatDate(new Date(year, month - 1, 1), { month: 'long', year: 'numeric' })
}