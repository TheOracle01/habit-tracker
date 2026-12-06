import { useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { HabitsProvider } from './state/HabitsContext.jsx'
import { useHashRoute } from './state/useHashRoute.js'
import TabBar from './components/TabBar.jsx'
import TodayView from './views/TodayView.jsx'
import StatsView from './views/StatsView.jsx'
import HabitView from './views/HabitView.jsx'
import './styles/app.css'

// Page transition: views fade and slide. Habit detail comes in from the right,
// the main tabs rise up from below.
const pageMotion = {
  initial: (view) => (view === 'habit' ? { opacity: 0, x: 40 } : { opacity: 0, y: 14 }),
  animate: { opacity: 1, x: 0, y: 0, transition: { type: 'spring', stiffness: 260, damping: 30 } },
  exit: (view) => (view === 'habit' ? { opacity: 0, x: 40, transition: { duration: 0.18 } } : { opacity: 0, y: -8, transition: { duration: 0.15 } }),
}

function Shell() {
  const route = useHashRoute()
  const [sheet, setSheet] = useState(null) // null | { habit?: object }

  const openAdd = () => setSheet({})
  const openEdit = (habit) => setSheet({ habit })

  return (
    <div className="app">
      <AnimatePresence mode="wait" custom={route.view}>
        <motion.main
          key={route.view + (route.id ?? '')}
          className="page"
          custom={route.view}
          variants={pageMotion}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {route.view === 'today' && <TodayView onAdd={openAdd} />}
          {route.view === 'stats' && <StatsView onAdd={openAdd} />}
          {route.view === 'habit' && <HabitView id={route.id} onEdit={openEdit} />}
        </motion.main>
      </AnimatePresence>
      <TabBar view={route.view} onAdd={openAdd} />
      {sheet && null /* add/edit sheet comes in stage 3 */}
    </div>
  )
}

export default function App() {
  return (
    <HabitsProvider>
      {/* respects the "reduce motion" setting on the user's device */}
      <MotionConfig reducedMotion="user">
        <Shell />
      </MotionConfig>
    </HabitsProvider>
  )
}
