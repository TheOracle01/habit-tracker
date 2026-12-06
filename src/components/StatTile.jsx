import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView } from 'framer-motion'

// Counts up from 0 to `value` the first time the tile scrolls into view.
export function useCountUp(value, duration = 1.1) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (!inView) return
    const controls = animate(0, value, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setShown(Math.round(v)) })
    return () => controls.stop()
  }, [inView, value, duration])
  return [ref, shown]
}

export default function StatTile({ label, value, suffix = '', hint, index = 0 }) {
  const [ref, shown] = useCountUp(value)
  return (
    <motion.div
      ref={ref}
      className="tile card"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26, delay: index * 0.06 }}
    >
      <span className="tile-label">{label}</span>
      <span className="tile-value">{shown}<small>{suffix}</small></span>
      {hint && <span className="tile-hint">{hint}</span>}
    </motion.div>
  )
}
