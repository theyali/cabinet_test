import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// In docker compose VITE_API_PROXY=http://backend:8000; locally defaults to localhost.
const apiTarget = process.env.VITE_API_PROXY ?? 'http://localhost:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': apiTarget,
      '/media': apiTarget,
    },
  },
})
