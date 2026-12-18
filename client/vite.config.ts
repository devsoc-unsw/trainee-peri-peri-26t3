import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // .env is in the repo root.
  envDir: '..',
  server: {
    // Listen on the network too, so phones can open the dev server (or a tunnel to it).
    host: true,
    // Allow any hostname, e.g. a temporary *.trycloudflare.com tunnel for the demo.
    allowedHosts: true,
    // With VITE_API_URL="/api", the browser calls /api/... and Vite forwards it to the server.
    // Then the whole app needs only one URL.
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
