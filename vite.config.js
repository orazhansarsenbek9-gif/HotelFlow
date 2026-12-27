import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

const proxy = { '/api': { target: `http://127.0.0.1:${process.env.HOTEL_API_PORT || 3002}`, changeOrigin: true } }
export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
  test: { environment: 'jsdom', setupFiles: ['./src/testSetup.js'], clearMocks: true }
})
