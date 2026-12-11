import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The dev server proxies each API family to its service, so the browser sees
// one origin. Cookies and WebSockets keep working without CORS tricks.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api/v1/auth': { target: 'http://127.0.0.1:8081', changeOrigin: false },
      '/api/v1/users': { target: 'http://127.0.0.1:8082', changeOrigin: false },
      '/api/v1/wallet': { target: 'http://127.0.0.1:8083', changeOrigin: false },
      '/api/v1': { target: 'http://127.0.0.1:8084', changeOrigin: false },
      '/ws/account': { target: 'ws://127.0.0.1:8084', ws: true },
      '/market-ws': { target: 'ws://127.0.0.1:8090', ws: true, rewrite: (path) => path.replace(/^\/market-ws/, '/ws') },
    },
  },
})
