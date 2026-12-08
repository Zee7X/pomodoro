/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core'
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null } | string>
}

// Semua aset aplikasi disimpan di cache saat instalasi (FR-P2).
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// Navigasi ke halaman aplikasi dilayani dari index.html di cache supaya
// tetap bisa dibuka offline. Galeri desain dan dokumen tidak ikut.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('index.html'), {
    denylist: [/\/design\//, /\/docs\//],
  }),
)

// Versi baru langsung aktif setelah terpasang, jadi reload biasa sudah
// memuat versi terbaru. Halaman yang sedang terbuka tidak dimuat ulang
// diam-diam: aplikasi menampilkan "Versi baru tersedia, muat ulang?" (FR-P4).
// Status timer, tugas, dan riwayat tersimpan, jadi reload aman kapan saja.
self.addEventListener('install', () => {
  void self.skipWaiting()
})
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') void self.skipWaiting()
})
clientsClaim()

// Klik notifikasi membawa fokus ke jendela aplikasi (FR-N3).
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    (async () => {
      const scope = self.registration.scope
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const client = all.find((c) => c.url.startsWith(scope))
      if (client) {
        await client.focus()
        return
      }
      await self.clients.openWindow(scope)
    })(),
  )
})
