// Stage 1: app shell with design tokens applied.
export default function App() {
  const swatches = ['tomato', 'sun', 'moss', 'sea', 'plum', 'rose']
  return (
    <main style={{ maxWidth: 520, margin: '0 auto', padding: '48px 20px' }}>
      <p style={{ color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '.12em', fontSize: 12, fontWeight: 600 }}>
        Kept · design tokens
      </p>
      <h1 style={{ fontSize: 44, lineHeight: 1.05, margin: '8px 0 12px' }}>
        Habits, <em style={{ color: 'var(--accent)' }}>kept.</em>
      </h1>
      <p style={{ color: 'var(--ink-2)', margin: '0 0 32px' }}>
        A calm habit tracker. Fraunces for headings, DM Sans for text, warm paper and ink colours.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {swatches.map((s) => (
          <div key={s} style={{ background: `var(--h-${s}-soft)`, borderRadius: 'var(--radius-m)', padding: 16 }}>
            <div style={{ width: 28, height: 28, borderRadius: 99, background: `var(--h-${s})`, marginBottom: 10 }} />
            <span style={{ fontSize: 14, fontWeight: 600, textTransform: 'capitalize' }}>{s}</span>
          </div>
        ))}
      </div>
    </main>
  )
}
