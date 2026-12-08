import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { create } from 'zustand'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface PwaStore {
  offlineReady: boolean
  needRefresh: boolean
  installEvent: BeforeInstallPromptEvent | null
  update: () => void
}

const usePwa = create<PwaStore>()(() => ({
  offlineReady: false,
  needRefresh: false,
  installEvent: null,
  update: () => {},
}))

// Event ini bisa muncul sebelum React selesai dirender, jadi didengarkan
// sejak modul dimuat (FR-P3).
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    usePwa.setState({ installEvent: e as BeforeInstallPromptEvent })
  })
  window.addEventListener('appinstalled', () => usePwa.setState({ installEvent: null }))
}

/** Aplikasi Pomodoro sering dibiarkan terbuka seharian, jadi cek versi baru berkala. */
const UPDATE_CHECK_MS = 60 * 60 * 1000

// Service worker baru langsung mengambil alih (lihat src/sw.ts). Kalau itu
// terjadi saat halaman ini sudah dikendalikan versi lama, halaman ini masih
// memakai kode lama, jadi tampilkan ajakan muat ulang.
if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
  const hadController = Boolean(navigator.serviceWorker.controller)
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) usePwa.setState({ needRefresh: true, update: () => window.location.reload() })
  })
}

/** Mendaftarkan service worker. Dipasang sekali di App. */
export function usePwaRegistration(): void {
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: (_url, reg) => {
      if (!reg) return
      setInterval(() => void reg.update().catch(() => {}), UPDATE_CHECK_MS)
    },
    onRegisterError: (err) => console.error('[fokus] service worker gagal didaftarkan', err),
  })

  useEffect(() => {
    usePwa.setState((s) => ({
      needRefresh: s.needRefresh || needRefresh,
      // `offlineReady` dari plugin hanya true saat instalasi pertama. Pada
      // kunjungan berikutnya, halaman yang dikendalikan SW juga siap offline.
      offlineReady: offlineReady || Boolean(navigator.serviceWorker?.controller),
      // Kalau masih ada SW versi lama yang menunggu (dari build sebelumnya),
      // aktifkan dulu lalu muat ulang. Selain itu cukup muat ulang.
      update: needRefresh ? () => void updateServiceWorker(true) : s.update,
    }))
  }, [needRefresh, offlineReady, updateServiceWorker])
}

export function useRegisterSWState() {
  const offlineReady = usePwa((s) => s.offlineReady)
  const needRefresh = usePwa((s) => s.needRefresh)
  const update = usePwa((s) => s.update)
  return { offlineReady, needRefresh, update }
}

export function useInstallPrompt() {
  const event = usePwa((s) => s.installEvent)
  return {
    canInstall: event !== null,
    install: async () => {
      if (!event) return
      await event.prompt()
      await event.userChoice.catch(() => null)
      usePwa.setState({ installEvent: null })
    },
  }
}
