export type NotifPermission = NotificationPermission | 'unsupported'

export function notificationPermission(): NotifPermission {
  if (typeof Notification === 'undefined') return 'unsupported'
  return Notification.permission
}

/** Meminta izin. Dipanggil hanya dari aksi pengguna (FR-N1). */
export async function requestNotificationPermission(): Promise<NotifPermission> {
  if (typeof Notification === 'undefined') return 'unsupported'
  if (Notification.permission !== 'default') return Notification.permission
  try {
    return await Notification.requestPermission()
  } catch {
    return Notification.permission
  }
}

/**
 * Menampilkan notifikasi sistem lewat service worker (FR-N2), supaya klik
 * notifikasi bisa memfokuskan jendela aplikasi (FR-N3, lihat src/sw.ts).
 * Kalau service worker belum aktif (mis. saat dev), pakai Notification biasa.
 */
export async function showNotification(title: string, body: string): Promise<void> {
  if (notificationPermission() !== 'granted') return
  const options: NotificationOptions = {
    body,
    tag: 'fokus-phase',
    icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
    badge: `${import.meta.env.BASE_URL}pwa-192x192.png`,
  }
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    if (reg?.active) {
      await reg.showNotification(title, options)
      return
    }
  } catch {
    // jatuh ke Notification biasa
  }
  try {
    const n = new Notification(title, options)
    n.onclick = () => {
      window.focus()
      n.close()
    }
  } catch {
    // Beberapa browser mobile hanya mengizinkan notifikasi lewat service worker.
  }
}
