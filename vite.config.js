import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base matches the GitHub Pages path: https://theoracle01.github.io/habit-tracker/
export default defineConfig({
  plugins: [react()],
  base: '/habit-tracker/',
})
