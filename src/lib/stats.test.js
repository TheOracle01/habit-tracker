import { describe, expect, it } from 'vitest'
import { addDays, fromKey, startOfWeek, toKey } from './dates.js'
import { bestStreak, completionRate, currentStreak, dayProgress, heatmap, weeklyRates } from './stats.js'
import { scheduleText } from './format.js'
import { parseHash } from '../state/useHashRoute.js'
import { reducer } from '../state/HabitsContext.jsx'

// Fixed "today" so the tests give the same result on any day: Wed 9 Dec 2026
const TODAY = fromKey('2026-12-09')
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]

function habit(days = EVERY_DAY, createdAt = '2026-11-01') {
  return { id: 'h', name: 'Test', emoji: '✅', color: 'sea', days, createdAt }
}
// checks from a list of 'days ago' numbers
function checksFrom(daysAgo) {
  const out = {}
  for (const n of daysAgo) out[toKey(addDays(TODAY, -n))] = true
  return { h: out }
}

describe('dates', () => {
  it('round-trips a date key', () => {
    expect(toKey(fromKey('2026-02-28'))).toBe('2026-02-28')
  })
  it('adds days across a month end', () => {
    expect(toKey(addDays(fromKey('2026-01-31'), 1))).toBe('2026-02-01')
  })
  it('starts weeks on Monday', () => {
    expect(toKey(startOfWeek(TODAY))).toBe('2026-12-07')
    expect(toKey(startOfWeek(fromKey('2026-12-13')))).toBe('2026-12-07') // a Sunday
  })
})

describe('currentStreak', () => {
  it('counts consecutive done days including today', () => {
    expect(currentStreak(habit(), checksFrom([0, 1, 2]), TODAY)).toBe(3)
  })
  it('stays alive if today is not done yet', () => {
    expect(currentStreak(habit(), checksFrom([1, 2, 3, 4]), TODAY)).toBe(4)
  })
  it('breaks on a missed scheduled day', () => {
    expect(currentStreak(habit(), checksFrom([0, 1, 3, 4]), TODAY)).toBe(2)
  })
  it('skips days the habit is not scheduled', () => {
    // Mon/Wed/Fri habit; done today (Wed), Mon 7th and Fri 4th
    const mwf = habit([1, 3, 5])
    expect(currentStreak(mwf, checksFrom([0, 2, 5]), TODAY)).toBe(3)
  })
  it('is 0 with no check-ins', () => {
    expect(currentStreak(habit(), { h: {} }, TODAY)).toBe(0)
  })
  it('never counts days before the habit was created', () => {
    const fresh = habit(EVERY_DAY, '2026-12-08')
    expect(currentStreak(fresh, checksFrom([0, 1, 2, 3]), TODAY)).toBe(2)
  })
})

describe('bestStreak', () => {
  it('finds the longest run in the past', () => {
    // run of 5 (days 20..16 ago), a gap, then run of 2
    expect(bestStreak(habit(), checksFrom([20, 19, 18, 17, 16, 2, 1]), TODAY)).toBe(5)
  })
})

describe('completionRate', () => {
  it('is done scheduled days / scheduled days', () => {
    const r = completionRate(habit(), checksFrom([0, 1, 2, 3, 4]), addDays(TODAY, -9), TODAY)
    expect(r).toBeCloseTo(0.5)
  })
  it('is 0 when nothing was scheduled', () => {
    expect(completionRate(habit([]), { h: {} }, addDays(TODAY, -7), TODAY)).toBe(0)
  })
})

describe('dayProgress, heatmap and weeklyRates', () => {
  const habits = [habit(), { ...habit(), id: 'g' }]
  const checks = { ...checksFrom([0, 1]), g: { [toKey(TODAY)]: true } }

  it('counts done habits for a day', () => {
    expect(dayProgress(habits, checks, TODAY)).toEqual({ done: 2, total: 2, ratio: 1 })
    expect(dayProgress(habits, checks, addDays(TODAY, -1))).toMatchObject({ done: 1, total: 2 })
  })
  it('builds a weeks x 7 grid with future days empty', () => {
    const grid = heatmap(habits, checks, 4, TODAY)
    expect(grid).toHaveLength(4)
    expect(grid[3]).toHaveLength(7)
    expect(grid[3][6].ratio).toBeNull() // Sunday 13th is in the future
  })
  it('returns one rate per week, oldest first', () => {
    const weeks = weeklyRates(habits, checks, 3, TODAY)
    expect(weeks).toHaveLength(3)
    expect(toKey(weeks[2].start)).toBe('2026-12-07')
  })
})

describe('scheduleText', () => {
  it('names common schedules', () => {
    expect(scheduleText(EVERY_DAY)).toBe('Every day')
    expect(scheduleText([1, 2, 3, 4, 5])).toBe('Weekdays')
    expect(scheduleText([0, 6])).toBe('Weekends')
    expect(scheduleText([5, 1, 3])).toBe('Mon, Wed, Fri')
  })
})

describe('router', () => {
  it('reads views from the hash', () => {
    expect(parseHash('')).toEqual({ view: 'today' })
    expect(parseHash('#/stats')).toEqual({ view: 'stats' })
    expect(parseHash('#/habit/abc')).toEqual({ view: 'habit', id: 'abc' })
    expect(parseHash('#/nonsense')).toEqual({ view: 'today' })
  })
})

describe('reducer', () => {
  const empty = { habits: [], checks: {}, theme: 'system' }
  it('adds, toggles and removes a habit', () => {
    let s = reducer(empty, { type: 'add', habit: { name: 'Run', emoji: '🏃', color: 'sea', days: EVERY_DAY } })
    const id = s.habits[0].id
    s = reducer(s, { type: 'toggle', id, day: '2026-12-09' })
    expect(s.checks[id]['2026-12-09']).toBe(true)
    s = reducer(s, { type: 'toggle', id, day: '2026-12-09' })
    expect(s.checks[id]['2026-12-09']).toBeUndefined()
    s = reducer(s, { type: 'remove', id })
    expect(s.habits).toHaveLength(0)
    expect(s.checks[id]).toBeUndefined()
  })
  it('keeps the theme on reset', () => {
    const s = reducer({ ...empty, theme: 'dark', habits: [habit()] }, { type: 'reset' })
    expect(s).toEqual({ ...empty, theme: 'dark' })
  })
})
