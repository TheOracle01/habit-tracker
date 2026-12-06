# Kept: a habit tracker

**Habits, kept.** A single page app for building daily habits: tick habits off each day, keep streaks going and see your progress over time.

**Live app:** https://theoracle01.github.io/habit-tracker/
**Kanban board:** https://github.com/users/TheOracle01/projects/1

<p>
  <img src="docs/screenshots/16-final-today-light.png" width="240" alt="Today screen, light mode">
  <img src="docs/screenshots/17-final-today-dark.png" width="240" alt="Today screen, dark mode">
  <img src="docs/screenshots/18-final-stats-light.png" width="240" alt="Stats screen">
</p>

## Features

- **Today:** a progress ring, a week strip to look back at past days, and one-tap check-ins with streak counters. Confetti plays when every habit for the day is done.
- **Add / edit / delete habits:** a bottom sheet with a live preview, emoji and colour pickers, and a choice of which days the habit is due (every day, weekdays, Mon/Wed/Fri...).
- **Stats:** headline numbers, an activity heatmap, weekly completion bars and a ranking of habits by how often they were kept.
- **Habit detail:** current and best streak, 30-day rate, and a month calendar where you can tap a past day to fix a missed check-in.
- **Light and dark mode:** follows the device, or can be switched by hand.
- **Works offline after loading:** all data is saved in the browser (localStorage), and no account is needed.
- **Animations** throughout (Framer Motion), with the device's "reduce motion" setting respected.
- Works on phones from 280px (Galaxy Fold) up to desktop.

## Run it locally

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/TheOracle01/habit-tracker.git
cd habit-tracker
npm install
npm run dev      # open the link it prints
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server with hot reload |
| `npm test` | Run the unit tests (Vitest) |
| `npm run build` | Build the production version into `dist/` |
| `npm run preview` | Serve the production build locally |

Pushing to `main` runs the tests, builds the app and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).

## Tech stack

React 18 · Vite 6 · Framer Motion 11 · Vitest · plain CSS with custom properties · GitHub Actions + GitHub Pages

## Project structure

```
src/
  App.jsx              app shell: provider, router, page transitions, sheet
  state/               HabitsContext (data + localStorage), useHashRoute (router)
  views/               TodayView, StatsView, HabitView (one per screen)
  components/          HabitCard, HabitSheet, ProgressRing, WeekStrip, Heatmap, ...
  lib/                 dates.js, stats.js (streak maths), format.js, sample.js
  styles/              tokens.css (design tokens), base.css, app.css
docs/
  TECHNICAL.md         technical documentation of the key components
  screenshots/         progress and final screenshots
```

See **[docs/TECHNICAL.md](docs/TECHNICAL.md)** for how it works.

## Team

| Member | Role |
|---|---|
| Ayomide Animashaun | Development (build) |
| Gabriel Ejiro | Design and UI |
| Olorunfemi Owolabi | Testing and screenshot review |
| Oscar Inyamibwa | Documentation and report |

Work was planned and tracked on a GitHub Projects Kanban board with **To Do, In Progress, In Review and Done** columns. Each card is a GitHub issue with an Owner, and commits close their issues (e.g. `Closes #7`).
