import { AnimatePresence, motion } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'
import { AutoIcon, MoonIcon, SunIcon } from './Icons.jsx'

const ORDER = ['system', 'light', 'dark']
const ICONS = { system: AutoIcon, light: SunIcon, dark: MoonIcon }
const LABELS = { system: 'Theme: follow device', light: 'Theme: light', dark: 'Theme: dark' }

// Cycles device > light > dark. The icon spins out and the next spins in.
export default function ThemeToggle() {
  const { theme, setTheme } = useHabits()
  const Icon = ICONS[theme]
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length]

  return (
    <button className="icon-btn" onClick={() => setTheme(next)} aria-label={LABELS[theme]} title={LABELS[theme]}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          style={{ display: 'grid' }}
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <Icon />
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
