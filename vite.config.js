import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base matches the GitHub Pages path: https://theoracle01.github.io/habit-tracker/
export default defineConfig({
  plugins: [react()],
  base: '/habit-tracker/',
  // bundle these together up front so the dev server never ends up with two
  // copies of React (that caused an "Invalid hook call" crash in stage 2)
  optimizeDeps: { include: ['react', 'react-dom', 'framer-motion'] },
})
