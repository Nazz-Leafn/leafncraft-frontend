import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendUrl = env.VITE_API_URL?.replace('/api', '') || $import.meta.env.VITE_API_URL.replace('/api', '')

  return {
    plugins: [react()],
    server: {
      port: 5173,
      // Proxy hanya aktif saat development (npm run dev)
      // Saat production, frontend langsung request ke URL backend via axios baseURL
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
        },
        '/uploads': {
          target: backendUrl,
          changeOrigin: true,
        },
      },
    },
  }
})
