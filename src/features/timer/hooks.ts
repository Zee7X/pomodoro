import { useEffect, useRef } from 'react'
import { unlockAudio } from '../../lib/audio'
import { notificationPermission, requestNotificationPermission } from '../../lib/notifications'
import { t } from '../../i18n/id'
import { useSettings } from '../settings/store'
import { useUi } from '../ui/store'
import { createClock, useNow } from './clock'
import { formatMs, getRemainingMs } from './engine'
import { useTimer } from './store'

/** Sisa waktu yang diperbarui ~4x per detik saat timer berjalan. */
export function useRemainingMs(): number {
  const timer = useTimer((s) => s.timer)
  const now = useNow((s) => s.now)
  return getRemainingMs(timer, now)
}

let preparedOnce = false

/**
 * Persiapan saat pengguna pertama kali menekan Mulai: membuka audio,
 * meminta izin notifikasi (FR-N1), dan meminta penyimpanan persisten (FR-X4).
 * Harus dipanggil langsung dari event klik/keyboard.
 */
function prepareOnUserGesture(): void {
  unlockAudio()
  if (preparedOnce) return
  preparedOnce = true

  void navigator.storage?.persist?.().catch(() => false)

  const { settings } = useSettings.getState()
  if (settings.notifications && notificationPermission() === 'default') {
    void requestNotificationPermission().then((p) => {
      if (p === 'denied') maybeShowDeniedNotice()
    })
  } else if (settings.notifications && notificationPermission() === 'denied') {
    maybeShowDeniedNotice()
  }
}

function maybeShowDeniedNotice() {
  const ui = useUi.getState()
  if (ui.notifDeniedNoticeSeen) return
  ui.showNotice('notifDenied')
  ui.markNotifDeniedSeen()
}

/** Aksi tombol MULAI/JEDA/LANJUT dan tombol Spasi. */
export function togglePrimary(): void {
  prepareOnUserGesture()
  useTimer.getState().toggle()
}

/**
 * Menjalankan jam selama timer berjalan dan memproses fase yang selesai.
 * Dipasang sekali di App.
 */
export function useTimerDriver(): void {
  const status = useTimer((s) => s.timer.status)
  const endTime = useTimer((s) => s.timer.endTime)
  const clockRef = useRef<ReturnType<typeof createClock> | null>(null)

  useEffect(() => {
    const clock = createClock((now) => useTimer.getState().tick(now))
    clockRef.current = clock
    // Setiap perubahan status timer (mulai, jeda, lewati) memperbarui `now`
    // pada tick yang sama, supaya render pertama tidak memakai waktu basi.
    const unsub = useTimer.subscribe(() => useNow.setState({ now: Date.now() }))
    // Fase yang berakhir saat aplikasi tertutup diproses saat dibuka lagi.
    useTimer.getState().tick()

    const onVisible = () => {
      if (document.visibilityState === 'visible') clock.poke()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
      unsub()
      clock.dispose()
      clockRef.current = null
    }
  }, [])

  useEffect(() => {
    const clock = clockRef.current
    if (!clock) return
    if (status === 'running' && endTime !== null) clock.run(endTime)
    else clock.stop()
  }, [status, endTime])
}

/**
 * Judul tab (FR-T9), badge ikon aplikasi (FR-X3), dan pengumuman sisa waktu
 * per menit untuk pembaca layar (NFR-3).
 */
export function useTimerSideOutputs(): void {
  const timer = useTimer((s) => s.timer)
  const remaining = useRemainingMs()
  const announce = useUi((s) => s.announce)
  const lastMinute = useRef<number | null>(null)

  const time = formatMs(remaining)
  const minutesLeft = Math.ceil(remaining / 60_000)

  useEffect(() => {
    if (timer.status === 'running') document.title = t.title.running(time, timer.phase)
    else if (timer.status === 'paused') document.title = t.title.paused(time)
    else document.title = t.title.idle
  }, [time, timer.status, timer.phase])

  useEffect(() => {
    const nav = navigator as Navigator & {
      setAppBadge?: (n?: number) => Promise<void>
      clearAppBadge?: () => Promise<void>
    }
    if (!nav.setAppBadge) return
    if (timer.status === 'running') void nav.setAppBadge(minutesLeft).catch(() => {})
    else void nav.clearAppBadge?.().catch(() => {})
  }, [minutesLeft, timer.status])

  useEffect(() => {
    if (timer.status !== 'running') {
      lastMinute.current = null
      return
    }
    if (lastMinute.current !== minutesLeft) {
      // Lewati pengumuman pertama saat baru mulai supaya tidak bertabrakan
      // dengan label tombol yang dibacakan.
      if (lastMinute.current !== null) announce(t.timer.announce(minutesLeft, timer.phase))
      lastMinute.current = minutesLeft
    }
  }, [minutesLeft, timer.status, timer.phase, announce])

  useEffect(() => {
    document.documentElement.setAttribute('data-phase', timer.phase)
  }, [timer.phase])
}
