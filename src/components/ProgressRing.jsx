import { motion } from 'framer-motion'

// Circular progress. pathLength (0..1) is animated by Framer Motion with a
// spring, so the ring "fills" smoothly whenever a habit is ticked.
export default function ProgressRing({ value, size = 132, stroke = 12, color = 'var(--accent)', children }) {
  const r = (size - stroke) / 2
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-sunk)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          style={{ rotate: -90, transformOrigin: '50% 50%' }}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: Math.max(value, 0.0001), opacity: value > 0 ? 1 : 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
        />
      </svg>
      {children && <div className="ring-center">{children}</div>}
    </div>
  )
}
