import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    manifest: {
      name: 'GoLoka', short_name: 'GoLoka', description: 'Discover Local. Experience More.',
      theme_color: '#12263F', background_color: '#12263F', display: 'standalone', start_url: '/',
      icons: [{ src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' fill='%2312263F'/%3E%3Ccircle cx='256' cy='230' r='120' fill='none' stroke='%23F2A93B' stroke-width='36'/%3E%3Cpath d='M256 420 L170 300 H342 Z' fill='%23F2A93B'/%3E%3Ccircle cx='256' cy='230' r='38' fill='%232FB5A0'/%3E%3C/svg%3E", sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
    }
  })]
})
