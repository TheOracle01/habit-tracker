import ThemeToggle from '../components/ThemeToggle.jsx'

// Stage 2 placeholder: stats come in stage 4.
export default function StatsView() {
  return (
    <header className="page-head">
      <div>
        <p className="eyebrow">Your progress</p>
        <h1 className="title">Stats<em>.</em></h1>
      </div>
      <ThemeToggle />
    </header>
  )
}
