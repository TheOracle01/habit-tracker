// App-wide state: habits, check-ins and settings.
// A reducer holds the state, React context shares it, and every change is
// saved to localStorage so data survives a page reload.

import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { toKey } from '../lib/dates.js'
import { makeSample } from '../lib/sample.js'

const STORAGE_KEY = 'kept:v1'
const EMPTY = { habits: [], checks: {}, theme: 'system' }

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const data = JSON.parse(raw)
    // guard against broken or old data
    if (!Array.isArray(data.habits) || typeof data.checks !== 'object') return EMPTY
    return { ...EMPTY, ...data }
  } catch {
    return EMPTY
  }
}

function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // storage full or blocked (private mode): the app still works for this visit
  }
}

function newId() {
  return crypto.randomUUID?.() ?? `h-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      const habit = { ...action.habit, id: newId(), createdAt: toKey(new Date()) }
      return { ...state, habits: [...state.habits, habit], checks: { ...state.checks, [habit.id]: {} } }
    }
    case 'update':
      return { ...state, habits: state.habits.map((h) => (h.id === action.id ? { ...h, ...action.changes } : h)) }
    case 'remove': {
      const { [action.id]: _gone, ...checks } = state.checks
      return { ...state, habits: state.habits.filter((h) => h.id !== action.id), checks }
    }
    case 'toggle': {
      const days = { ...(state.checks[action.id] ?? {}) }
      if (days[action.day]) delete days[action.day]
      else days[action.day] = true
      return { ...state, checks: { ...state.checks, [action.id]: days } }
    }
    case 'sample':
      return { ...state, ...makeSample() }
    case 'reset':
      return { ...EMPTY, theme: state.theme }
    case 'theme':
      return { ...state, theme: action.theme }
    default:
      return state
  }
}

const HabitsContext = createContext(null)

export function HabitsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => save(state), [state])

  // apply the theme to <html data-theme>
  useEffect(() => {
    const root = document.documentElement
    if (state.theme === 'system') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', state.theme)
  }, [state.theme])

  const api = useMemo(
    () => ({
      ...state,
      addHabit: (habit) => dispatch({ type: 'add', habit }),
      updateHabit: (id, changes) => dispatch({ type: 'update', id, changes }),
      removeHabit: (id) => dispatch({ type: 'remove', id }),
      toggleCheck: (id, date) => dispatch({ type: 'toggle', id, day: toKey(date) }),
      loadSample: () => dispatch({ type: 'sample' }),
      resetAll: () => dispatch({ type: 'reset' }),
      setTheme: (theme) => dispatch({ type: 'theme', theme }),
    }),
    [state],
  )

  return <HabitsContext.Provider value={api}>{children}</HabitsContext.Provider>
}

export function useHabits() {
  const ctx = useContext(HabitsContext)
  if (!ctx) throw new Error('useHabits must be used inside <HabitsProvider>')
  return ctx
}
