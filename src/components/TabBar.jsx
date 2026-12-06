import { motion } from 'framer-motion'
import { navigate } from '../state/useHashRoute.js'
import { PlusIcon, StatsIcon, TodayIcon } from './Icons.jsx'

// Floating bottom navigation. The grey pill behind the active tab is a shared
// layout element (layoutId), so Framer Motion slides it between tabs.
export default function TabBar({ view, onAdd }) {
  const tabs = [
    { id: 'today', label: 'Today', path: '/', Icon: TodayIcon },
    { id: 'stats', label: 'Stats', path: '/stats', Icon: StatsIcon },
  ]
  const active = view === 'habit' ? null : view

  const renderTab = ({ id, label, path, Icon }) => (
    <button
      key={id}
      className="tab"
      aria-current={active === id ? 'page' : undefined}
      onClick={() => navigate(path)}
    >
      {active === id && (
        <motion.span layoutId="tab-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
      )}
      <Icon />
      <span>{label}</span>
    </button>
  )

  return (
    <motion.nav
      className="tabbar"
      aria-label="Main"
      initial={{ y: 100, x: '-50%', opacity: 0 }}
      animate={{ y: 0, x: '-50%', opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.15 }}
    >
      {renderTab(tabs[0])}
      <motion.button
        className="fab"
        onClick={onAdd}
        aria-label="Add a habit"
        whileHover={{ rotate: 90 }}
        whileTap={{ scale: 0.88 }}
        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      >
        <PlusIcon />
      </motion.button>
      {renderTab(tabs[1])}
    </motion.nav>
  )
}
