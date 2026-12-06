import { useEffect, useState } from 'react'
import { motion, useDragControls } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'
import { navigate } from '../state/useHashRoute.js'
import { WEEKDAYS_LETTER, WEEKDAYS_SHORT, WEEK_ORDER } from '../lib/dates.js'

export const EMOJIS = ['💧', '📚', '🏃', '🧘', '🥗', '😴', '✍️', '🎸', '💊', '🧹', '🌱', '☀️',
  '🚶', '🏋️', '🧠', '📵', '🍎', '🗣️', '💻', '🎨', '🙏', '🦷', '💰', '❤️']
export const COLORS = ['tomato', 'sun', 'moss', 'sea', 'plum', 'rose']
const PRESETS = [
  { label: 'Every day', days: [0, 1, 2, 3, 4, 5, 6] },
  { label: 'Weekdays', days: [1, 2, 3, 4, 5] },
  { label: 'Weekends', days: [0, 6] },
]

// Bottom sheet for adding or editing a habit.
// Slides up with a spring, can be dragged down by its handle to close, and
// closes with Escape or a tap on the dimmed background.
export default function HabitSheet({ habit, onClose }) {
  const { addHabit, updateHabit, removeHabit } = useHabits()
  const editing = Boolean(habit)
  const [name, setName] = useState(habit?.name ?? '')
  const [emoji, setEmoji] = useState(habit?.emoji ?? EMOJIS[0])
  const [color, setColor] = useState(habit?.color ?? COLORS[0])
  const [days, setDays] = useState(habit?.days ?? [0, 1, 2, 3, 4, 5, 6])
  const [confirmDelete, setConfirmDelete] = useState(false)
  const drag = useDragControls()
  // a habit's own emoji may not be in the list (e.g. 🇩🇪 from the examples), so show it first
  const [emojiChoices] = useState(() => (EMOJIS.includes(emoji) ? EMOJIS : [emoji, ...EMOJIS.slice(0, -1)]))

  const valid = name.trim().length > 0 && days.length > 0

  // Escape closes, and the page behind can't scroll while the sheet is open
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const toggleDay = (d) => setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort()))

  const submit = (e) => {
    e.preventDefault()
    if (!valid) return
    const data = { name: name.trim(), emoji, color, days }
    if (editing) updateHabit(habit.id, data)
    else addHabit(data)
    onClose()
  }

  const handleDelete = () => {
    if (!confirmDelete) return setConfirmDelete(true)
    removeHabit(habit.id)
    onClose()
    navigate('/')
  }

  return (
    <div className="sheet-layer">
      <motion.div className="sheet-backdrop" onClick={onClose}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.form
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={editing ? 'Edit habit' : 'New habit'}
        onSubmit={submit}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 380, damping: 38 }}
        drag="y"
        dragListener={false}
        dragControls={drag}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, info) => (info.offset.y > 120 || info.velocity.y > 600) && onClose()}
      >
        <div className="sheet-handle" onPointerDown={(e) => drag.start(e)}><span /></div>

        <div className="sheet-head">
          <h2>{editing ? 'Edit habit' : 'New habit'}</h2>
          <button type="button" className="btn btn-ghost sheet-cancel" onClick={onClose}>Cancel</button>
        </div>

        {/* live preview of the habit card */}
        <motion.div className="preview" layout style={{ '--c': `var(--h-${color})`, '--c-soft': `var(--h-${color}-soft)` }}>
          <motion.span key={emoji} className="habit-emoji" initial={{ scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 16 }}>{emoji}</motion.span>
          <span className="preview-name">{name.trim() || 'Your new habit'}</span>
        </motion.div>

        <label className="field">
          <span className="field-label">Name</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40}
            placeholder="e.g. Read 10 pages" autoComplete="off" enterKeyHint="done" />
        </label>

        <fieldset className="field">
          <legend className="field-label">Icon</legend>
          <div className="emoji-grid">
            {emojiChoices.map((e) => (
              <button type="button" key={e} className="emoji-opt" aria-pressed={emoji === e} onClick={() => setEmoji(e)}>
                {emoji === e && <motion.span layoutId="emoji-sel" className="emoji-sel" transition={{ type: 'spring', stiffness: 500, damping: 34 }} />}
                <span>{e}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend className="field-label">Colour</legend>
          <div className="swatches">
            {COLORS.map((c) => (
              <button type="button" key={c} className="swatch" aria-label={c} aria-pressed={color === c}
                style={{ background: `var(--h-${c})` }} onClick={() => setColor(c)}>
                {color === c && <motion.span layoutId="swatch-ring" className="swatch-ring" transition={{ type: 'spring', stiffness: 500, damping: 30 }} />}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend className="field-label">Days</legend>
          <div className="day-picker">
            {WEEK_ORDER.map((d) => (
              <motion.button type="button" key={d} className="day-opt" aria-pressed={days.includes(d)}
                aria-label={WEEKDAYS_SHORT[d]} onClick={() => toggleDay(d)} whileTap={{ scale: 0.88 }}>
                {WEEKDAYS_LETTER[d]}
              </motion.button>
            ))}
          </div>
          <div className="chips">
            {PRESETS.map((p) => (
              <button type="button" key={p.label} className="chip"
                aria-pressed={p.days.length === days.length && p.days.every((d) => days.includes(d))}
                onClick={() => setDays(p.days)}>{p.label}</button>
            ))}
          </div>
        </fieldset>

        <div className="sheet-actions">
          <button type="submit" className="btn btn-primary btn-block" disabled={!valid}>
            {editing ? 'Save changes' : 'Add habit'}
          </button>
          {editing && (
            <button type="button" className="btn btn-danger btn-block" onClick={handleDelete}
              onBlur={() => setConfirmDelete(false)}>
              {confirmDelete ? 'Tap again to delete for good' : 'Delete habit'}
            </button>
          )}
        </div>
      </motion.form>
    </div>
  )
}
