# Technical documentation

This document explains how **Kept** is built: the architecture, the data model, the key components and the logic behind streaks.

## 1. Architecture

Kept is a client-only **Single Page Application**. The browser loads one HTML page and one JavaScript bundle. After that, every screen change happens in JavaScript, with no page reloads and no server.

```mermaid
flowchart TD
  main[main.jsx] --> App
  App --> Provider[HabitsProvider<br/>state + localStorage]
  Provider --> Shell
  Shell --> Router[useHashRoute<br/>#/ · #/stats · #/habit/:id]
  Shell --> Views
  Shell --> TabBar
  Shell --> Sheet[HabitSheet<br/>add / edit]
  Views --> Today[TodayView]
  Views --> Stats[StatsView]
  Views --> Detail[HabitView]
  Today --> Ring[ProgressRing] & Week[WeekStrip] & Card[HabitCard] & Confetti
  Stats --> Tiles[StatTile] & Heat[Heatmap] & Bars[WeekBars]
  Detail --> Tiles & Cal[MonthCalendar]
  Today & Stats & Detail --> Lib[lib/stats.js · lib/dates.js<br/>pure functions]
```

The code has three layers:

| Layer | Folder | Job |
|---|---|---|
| State | `src/state/` | Holds habits and check-ins, saves them, routes between screens |
| Logic | `src/lib/` | Pure functions: dates, streaks, completion rates. No React, so they are easy to test |
| UI | `src/views/`, `src/components/` | Draws the screens and animations, and calls the state functions |

## 2. Data model

Everything is stored under one localStorage key, `kept:v1`:

```js
{
  habits: [
    {
      id: "c1f0...",            // crypto.randomUUID()
      name: "Read 20 pages",
      emoji: "📚",
      color: "plum",            // one of tomato, sun, moss, sea, plum, rose
      days: [1, 3, 5],          // weekdays it is due, using Date.getDay() (0 = Sunday)
      createdAt: "2026-12-06"   // local date key
    }
  ],
  checks: {
    "c1f0...": { "2026-12-06": true, "2026-12-04": true }
  },
  theme: "system"               // "system" | "light" | "dark"
}
```

Design decisions:

- **Dates are stored as local `YYYY-MM-DD` strings, not timestamps.** A check-in belongs to a calendar day as the user sees it. Timestamps would move days around between time zones and around clock changes.
- **Check-ins are a map of maps** (`checks[habitId][dateKey]`), so "is this habit done on this day?" is a single lookup and toggling is easy.
- **Deleting a habit also deletes its check-ins**, so no orphan data builds up.

## 3. State management: `HabitsContext.jsx`

- A **`useReducer`** reducer handles all changes: `add`, `update`, `remove`, `toggle`, `sample`, `reset` and `theme`. Each action returns a new state object (no mutation), so React re-renders correctly.
- **React Context** shares the state and action functions with every component through the `useHabits()` hook, so there's no prop drilling.
- A `useEffect` **saves to localStorage** after every change. Loading is wrapped in `try/catch` and checks the shape of the data, so broken or blocked storage (e.g. private browsing) falls back to an empty app instead of crashing.
- A second effect applies the theme by setting `data-theme` on `<html>`.

The reducer is exported and unit-tested on its own.

## 4. Routing: `useHashRoute.js`

A small custom hash router (about 30 lines) instead of a router library:

| URL | Screen |
|---|---|
| `#/` | Today |
| `#/stats` | Stats |
| `#/habit/<id>` | Habit detail |

- `parseHash()` turns the hash into `{ view, id }`. Unknown paths fall back to Today.
- The hook listens for the browser's `hashchange` event, so the **back and forward buttons work** and every screen has its own link.
- The part after `#` is never sent to the server. That means the app works on static hosting (GitHub Pages) with no server rules for "page not found".

## 5. Streak and stats logic: `lib/stats.js`

All functions are pure: they take habits and checks and return numbers.

**`currentStreak(habit, checks, today)`** counts completed scheduled days going back from today:

1. If today is scheduled but not ticked yet, start from yesterday. The day isn't over, so the streak isn't broken.
2. Walk back one day at a time until the habit's creation date.
3. **Skip days the habit isn't scheduled on**, so a Mon/Wed/Fri habit keeps its streak over Tuesday and the weekend.
4. Stop at the first scheduled day that isn't done.

**`bestStreak`** walks forward from the creation date and keeps the longest run. **`completionRate`** is done scheduled days divided by scheduled days in a range. **`dayProgress`**, **`heatmap`** and **`weeklyRates`** build the data for the ring, the heatmap grid and the bar chart.

`lib/dates.js` adds days using the calendar (`setDate(d + 1)`) rather than adding 24 hours. This avoids errors on days with a clock change, and weeks start on Monday.

## 6. Key components

| Component | What it does | Notable technique |
|---|---|---|
| `App.jsx` | Shell: provider, router, page transitions, sheet | `AnimatePresence mode="wait"` with direction-aware variants: the detail page slides in from the right, tabs rise from below |
| `TabBar` | Floating bottom navigation with a central add button | Shared `layoutId` makes the active pill slide between tabs |
| `TodayView` | Hero ring, week strip, today's habits, unscheduled habits | Fires confetti only when progress goes from below 100% to 100% on the same day (tracked with a `useRef`) |
| `HabitCard` | One habit with a check button | Spring scale on tap, SVG tick drawn with `pathLength`, 8-dot burst, colour fill sweeping in with `scaleX`, streak number rolling up |
| `ProgressRing` | Circular progress | SVG circle whose `pathLength` animates with a spring |
| `WeekStrip` | Mon–Sun selector with a mini ring per day | Future days are disabled, and you can move to previous weeks |
| `HabitSheet` | Add/edit/delete form in a bottom sheet | Drag-to-close (`useDragControls`), Escape to close, background scroll lock, live preview, delete needs a second tap |
| `Confetti` | Celebration burst | 70 pieces with random paths, removed after 2.6s, skipped when the user prefers reduced motion |
| `StatTile` | Big number tile | Counts up from 0 when scrolled into view (`useInView` + `animate`) |
| `Heatmap` | Activity grid by day | Colour strength from `color-mix()`. Shows 18 weeks on phones and 26 on wide screens (`matchMedia`) |
| `WeekBars` | Weekly completion chart | Bars grow with staggered springs |
| `MonthCalendar` | Per-habit month view | Slides left or right on month change, shows only the rows the month needs, and past days can be tapped to fix them |

## 7. Styling and design system

- **`tokens.css`** holds every colour, font, spacing, radius and easing value as CSS custom properties. Dark mode redefines the same tokens, either automatically (`prefers-color-scheme`) or when forced with `data-theme`.
- Fonts: **Fraunces** (headings) and **DM Sans** (text).
- Each habit colour has a strong and a soft tone (`--h-sea`, `--h-sea-soft`). Components set `--c` and `--c-soft` on themselves, so one CSS rule works for every colour.
- Mobile first, with breakpoints for very narrow phones (<360px), tablets (≥720px) and desktop (≥1000px). It respects safe areas (`env(safe-area-inset-*)`) for phones with a notch.
- Accessibility: real `<button>`s everywhere, `aria-pressed` / `aria-current` / `aria-label`, a visible focus ring, 16px inputs so iPhone doesn't zoom in, and `MotionConfig reducedMotion="user"`.

## 8. Testing

- **Unit tests** (`src/lib/stats.test.js`, Vitest, 19 tests) cover date maths across month ends, Monday-first weeks, all streak rules (today pending, missed days, unscheduled days, creation date), best streak, completion rate, heatmap and weekly data, schedule text, the router and the reducer. They use a fixed "today" so results don't depend on the day they run. Results are in [`test-results.txt`](test-results.txt).
- **Device testing:** an automated browser script (Playwright driving Chrome) opened every screen at 280, 360, 390, 412, 768 and 1440px wide, in light and dark mode, with Android and iPhone user agents. It checked for console errors and sideways scrolling and saved screenshots (`docs/screenshots/testing/`). The screenshots were then reviewed by eye, which found three layout problems that were fixed (see the report).
- The GitHub Actions workflow runs the tests before every deploy, so a failing test blocks publishing.

## 9. Build and deployment

- `vite.config.js` sets `base: '/habit-tracker/'` to match the GitHub Pages path, and pre-bundles React and Framer Motion together (see challenge 1 in the report).
- `.github/workflows/deploy.yml`: on every push to `main` it runs `npm ci`, `npm test` and `npm run build`, then publishes `dist/` to GitHub Pages.
- Production bundle: about 96 KB of JavaScript and 4.4 KB of CSS after gzip.
