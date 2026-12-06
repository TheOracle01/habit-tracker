import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const COLORS = ['tomato', 'sun', 'moss', 'sea', 'plum', 'rose']

// Fires a burst of confetti from the top of the screen each time `fire`
// changes to a new number. Pieces fall with random spin and drift, then the
// layer removes itself.
export default function Confetti({ fire }) {
  const [pieces, setPieces] = useState([])

  useEffect(() => {
    if (!fire) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const batch = Array.from({ length: 70 }, (_, i) => ({
      id: `${fire}-${i}`,
      x: (Math.random() - 0.5) * 2, // -1..1, side to side
      delay: Math.random() * 0.25,
      rotate: (Math.random() - 0.5) * 720,
      color: COLORS[i % COLORS.length],
      w: 6 + Math.random() * 6,
      round: Math.random() > 0.6,
    }))
    setPieces(batch)
    const t = setTimeout(() => setPieces([]), 2600)
    return () => clearTimeout(t)
  }, [fire])

  if (!pieces.length) return null
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          style={{
            width: p.w,
            height: p.round ? p.w : p.w * 1.6,
            borderRadius: p.round ? 99 : 2,
            background: `var(--h-${p.color})`,
          }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{
            x: [0, p.x * 160, p.x * 220],
            y: [0, -120 - Math.random() * 80, window.innerHeight * 0.9],
            rotate: p.rotate,
            opacity: [1, 1, 0],
          }}
          transition={{ duration: 2.1, delay: p.delay, ease: [0.2, 0.6, 0.4, 1], times: [0, 0.25, 1] }}
        />
      ))}
    </div>
  )
}
