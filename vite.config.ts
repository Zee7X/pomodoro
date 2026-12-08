/// <reference types="vitest/config" />
import { cp } from 'node:fs/promises'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages menyajikan repo di /<nama-repo>/. Workflow deploy mengisi
// BASE_PATH=/pomodoro/. Untuk dev lokal dan hosting di root domain cukup '/'.
const base = process.env.BASE_PATH ?? '/'

// Galeri desain dan dokumen ikut dipublikasikan di /design/ dan /docs/
// supaya tetap bisa dibuka online seperti sebelumnya. Folder ini tidak
// di-precache oleh service worker (lihat globIgnores dan src/sw.ts).
function copyDesignAndDocs(): Plugin {
  return {
    name: 'fokus:copy-design-and-docs',
    apply: 'build',
    async writeBundle(options) {
      const outDir = options.dir ?? 'dist'
      await cp('design', `${outDir}/design`, { recursive: true })
      await cp('docs', `${outDir}/docs`, { recursive: true })
    },
  }
}

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt',
      includeManifestIcons: false,
      injectRegister: false,
      manifest: {
        id: base,
        name: 'Fokus · Timer Pomodoro',
        short_name: 'Fokus',
        description:
          'Timer Pomodoro yang ringan, offline, tanpa akun. Semua data tersimpan di perangkat Anda.',
        lang: 'id',
        dir: 'ltr',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#F5F5F4',
        theme_color: '#F5F5F4',
        categories: ['productivity', 'utilities'],
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['design/**', 'docs/**'],
      },
      devOptions: { enabled: false },
    }),
    copyDesignAndDocs(),
  ],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
  },
})
