import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { networkInterfaces } from 'os'

function getLocalIP(): string {
  for (const nets of Object.values(networkInterfaces())) {
    for (const net of nets ?? []) {
      if (net.family === 'IPv4' && !net.internal) return net.address
    }
  }
  return 'localhost'
}

// In dev, auto-inject LAN IP so phones on the same WiFi can reach the dev server.
// In production the QR component falls back to window.location.origin at runtime.
if (!process.env['VITE_PUBLIC_URL']) {
  process.env['VITE_PUBLIC_URL'] = `http://${getLocalIP()}:5274`
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5274,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/media': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        ws: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Isolate the 3D stack into its own chunk so it's only fetched when
          // the landing page (`/`) is actually visited. ~280KB gzipped.
          if (
            id.includes('/three/') ||
            id.includes('/@react-three/') ||
            id.includes('/postprocessing/') ||
            id.includes('/troika-')
          ) {
            return 'three-stack'
          }
        },
      },
    },
  },
})
