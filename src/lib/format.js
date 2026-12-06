import { WEEKDAYS_SHORT, WEEK_ORDER } from './dates.js'

// Turns a days array into friendly text: "Every day", "Weekdays", "Mon, Wed, Fri".
export function scheduleText(days) {
  const set = new Set(days)
  if (set.size === 7) return 'Every day'
  if (set.size === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d))) return 'Weekdays'
  if (set.size === 2 && set.has(0) && set.has(6)) return 'Weekends'
  return WEEK_ORDER.filter((d) => set.has(d)).map((d) => WEEKDAYS_SHORT[d]).join(', ')
}

export function percent(ratio) {
  return `${Math.round(ratio * 100)}%`
}
