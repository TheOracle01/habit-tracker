// Example habits with ~4 months of made-up history, so a new user can see
// what the app looks like when it's full. Uses a seeded random number
// generator so the history is the same every time.

import { addDays, startOfDay, toKey } from './dates.js'

const EXAMPLES = [
  { name: 'Drink 2L of water', emoji: '💧', color: 'sea', days: [0, 1, 2, 3, 4, 5, 6], rate: 0.88 },
  { name: 'Read 20 pages', emoji: '📚', color: 'plum', days: [0, 1, 2, 3, 4, 5, 6], rate: 0.74 },
  { name: 'Morning run', emoji: '🏃', color: 'tomato', days: [1, 3, 5], rate: 0.8 },
  { name: 'Practise German', emoji: '🇩🇪', color: 'sun', days: [1, 2, 3, 4, 5], rate: 0.7 },
  { name: 'Stretch', emoji: '🧘', color: 'moss', days: [0, 1, 2, 3, 4, 5, 6], rate: 0.62 },
]

function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

export function makeSample(now = new Date()) {
  const today = startOfDay(now) // history stops at midnight, today starts empty
  const rand = seeded(42)
  const habits = []
  const checks = {}
  EXAMPLES.forEach((ex, i) => {
    const id = `sample-${i}`
    const created = addDays(today, -120 + i * 6)
    habits.push({ id, name: ex.name, emoji: ex.emoji, color: ex.color, days: ex.days, createdAt: toKey(created) })
    checks[id] = {}
    for (let day = created; day < today; day = addDays(day, 1)) {
      if (!ex.days.includes(day.getDay())) continue
      // a bit better in recent weeks, so the charts show progress
      const boost = day > addDays(today, -30) ? 0.1 : 0
      if (rand() < ex.rate + boost) checks[id][toKey(day)] = true
    }
  })
  // two habits already done today, so "today" shows partial progress
  checks['sample-0'][toKey(today)] = true
  checks['sample-1'][toKey(today)] = true
  return { habits, checks }
}
