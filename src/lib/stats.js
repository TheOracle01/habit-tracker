// Pure functions for streaks and completion. No React here, so they are easy
// to unit test (see stats.test.js).
//
// habit  = { id, name, emoji, color, days: [0..6 getDay values], createdAt: 'YYYY-MM-DD' }
// checks = { [habitId]: { 'YYYY-MM-DD': true } }

import { addDays, fromKey, startOfDay, toKey, startOfWeek } from './dates.js'

export function isScheduled(habit, date) {
  return habit.days.includes(date.getDay())
}

export function isDone(checks, habitId, date) {
  return Boolean(checks[habitId]?.[toKey(date)])
}

function createdDate(habit) {
  return fromKey(habit.createdAt)
}

// Current streak: completed scheduled days in a row, counting back from today.
// Days the habit isn't scheduled are skipped (they don't break the streak).
// If today is scheduled but not done yet, the streak is still alive, so we
// start counting from yesterday.
export function currentStreak(habit, checks, today = new Date()) {
  const start = createdDate(habit)
  let day = startOfDay(today)
  if (isScheduled(habit, day) && !isDone(checks, habit.id, day)) day = addDays(day, -1)

  let streak = 0
  while (day >= start) {
    if (isScheduled(habit, day)) {
      if (!isDone(checks, habit.id, day)) break
      streak++
    }
    day = addDays(day, -1)
  }
  return streak
}

// Longest run of completed scheduled days since the habit was created.
export function bestStreak(habit, checks, today = new Date()) {
  let best = 0
  let run = 0
  for (let day = createdDate(habit); day <= startOfDay(today); day = addDays(day, 1)) {
    if (!isScheduled(habit, day)) continue
    if (isDone(checks, habit.id, day)) {
      run++
      if (run > best) best = run
    } else if (toKey(day) !== toKey(today)) {
      run = 0 // today not being done yet doesn't end a run
    }
  }
  return best
}

// Share of scheduled days that were completed between two dates (inclusive).
export function completionRate(habit, checks, from, to) {
  let scheduled = 0
  let done = 0
  const first = createdDate(habit) > from ? createdDate(habit) : startOfDay(from)
  for (let day = first; day <= startOfDay(to); day = addDays(day, 1)) {
    if (!isScheduled(habit, day)) continue
    scheduled++
    if (isDone(checks, habit.id, day)) done++
  }
  return scheduled === 0 ? 0 : done / scheduled
}

export function totalCheckIns(checks) {
  return Object.values(checks).reduce((sum, days) => sum + Object.keys(days).length, 0)
}

// Habits due on a day, and how many are done.
export function dayProgress(habits, checks, date) {
  const due = habits.filter((h) => isScheduled(h, date) && createdDate(h) <= startOfDay(date))
  const done = due.filter((h) => isDone(checks, h.id, date)).length
  return { done, total: due.length, ratio: due.length ? done / due.length : 0 }
}

// Grid for the heatmap: `weeks` columns of 7 days (Mon..Sun), ending this week.
export function heatmap(habits, checks, weeks, today = new Date()) {
  const first = addDays(startOfWeek(today), -7 * (weeks - 1))
  const cols = []
  for (let w = 0; w < weeks; w++) {
    const col = []
    for (let d = 0; d < 7; d++) {
      const date = addDays(first, w * 7 + d)
      const future = date > startOfDay(today)
      const { done, total, ratio } = dayProgress(habits, checks, date)
      col.push({ key: toKey(date), date, done, total, ratio: future ? null : ratio })
    }
    cols.push(col)
  }
  return cols
}

// Completion rate for each of the last `weeks` weeks, oldest first.
export function weeklyRates(habits, checks, weeks, today = new Date()) {
  const thisWeek = startOfWeek(today)
  const out = []
  for (let w = weeks - 1; w >= 0; w--) {
    const start = addDays(thisWeek, -7 * w)
    let done = 0
    let total = 0
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, d)
      if (date > startOfDay(today)) break
      const p = dayProgress(habits, checks, date)
      done += p.done
      total += p.total
    }
    out.push({ start, done, total, ratio: total ? done / total : 0 })
  }
  return out
}
