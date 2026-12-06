// Small inline SVG icons. They use currentColor so they follow the text colour.
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }

export const TodayIcon = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8.5 12.2l2.4 2.4 4.6-4.8" />
  </svg>
)

export const StatsIcon = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M5 19V11M12 19V5M19 19v-6" />
  </svg>
)

export const PlusIcon = (p) => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...base} strokeWidth="2.4" {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const BackIcon = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
)

export const ChevronIcon = ({ dir = 'right', ...p }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...p}
    style={{ transform: dir === 'left' ? 'scaleX(-1)' : undefined }}>
    <path d="M9 5l7 7-7 7" />
  </svg>
)

export const SunIcon = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
  </svg>
)

export const MoonIcon = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...p}>
    <path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" />
  </svg>
)

export const AutoIcon = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 3.5v17" />
    <path d="M12 3.5a8.5 8.5 0 010 17z" fill="currentColor" stroke="none" />
  </svg>
)

export const EditIcon = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...p}>
    <path d="M4 20h4L19 9l-4-4L4 16v4z" />
  </svg>
)

export const FlameIcon = (p) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" {...p}>
    <path d="M12 2c1 3.5 5.5 6 5.5 11.2A5.5 5.5 0 0112 19a5.5 5.5 0 01-5.5-5.8c0-2.3 1.2-3.9 2.4-5 .2 1.5.9 2.6 2 3C11.6 8.5 11 5 12 2z" />
  </svg>
)
