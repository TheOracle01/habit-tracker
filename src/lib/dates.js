// Date helpers. Every day is stored as a local 'YYYY-MM-DD' key so a check-in
// never shifts to another day because of time zones.

export const DAY_MS = 86_400_000

export function toKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

// Adds days using the calendar, not milliseconds, so clock changes don't matter.
export function addDays(date, n) {
  const d = startOfDay(date)
  d.setDate(d.getDate() + n)
  return d
}

// Monday-first week.
export function startOfWeek(date) {
  const d = startOfDay(date)
  const offset = (d.getDay() + 6) % 7
  return addDays(d, -offset)
}

export function daysBetween(a, b) {
  return Math.round((startOfDay(b) - startOfDay(a)) / DAY_MS)
}

export function isSameDay(a, b) {
  return toKey(a) === toKey(b)
}

export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const WEEKDAYS_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
// Monday-first order of getDay() values, used for pickers and calendars.
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

export function formatLong(date) {
  return date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
}

export function formatMonth(date) {
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}
