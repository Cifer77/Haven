import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  preview: {
    allowedHosts: ['chill-crazed-upload.ngrok-free.dev'],
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Haven',
        short_name: 'Haven',
        description: 'Personal note-taking and task management',
        theme_color: '#0f0f0f',
        background_color: '#0d0b14',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            // Maskable variant — lets Android adaptive launchers crop safely
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Pre-cache all built assets including any future font files
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        // Serve index.html for any navigation request — keeps SPA routing intact offline
        navigateFallback: 'index.html',
        // Remove caches from old service worker versions on activation
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
