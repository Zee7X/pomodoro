import { playSound } from '../../lib/audio'
import { showNotification } from '../../lib/notifications'
import { t } from '../../i18n/id'
import { useSettings } from '../settings/store'
import { recordFocusSession } from '../tasks/repo'
import { useUi } from '../ui/store'
import { phaseDurationMs, type Completion } from './engine'
import { toTimerConfig } from './config'

/**
 * Efek samping saat fase selesai: simpan riwayat, tambah hitungan tugas,
 * bunyi, notifikasi, dan pengumuman untuk pembaca layar.
 */
export function handleCompletions(completions: Completion[]): void {
  const { settings } = useSettings.getState()
  const ui = useUi.getState()

  for (const c of completions) {
    if (c.phase === 'focus') {
      void recordFocusSession(c.startedAt, c.endedAt, c.durationMs, ui.activeTaskId)
    }
  }

  // Bunyi dan notifikasi hanya untuk fase yang barusan selesai, dan cukup
  // sekali walaupun beberapa fase terlewati sekaligus.
  const last = completions.findLast((c) => c.live)
  if (!last) return

  playSound(settings.sound, settings.volume)
  ui.announce(t.timer.announceDone(last.phase))

  if (settings.notifications) {
    const minutes = Math.round(phaseDurationMs(last.next, toTimerConfig(settings)) / 60_000)
    const title = last.phase === 'focus' ? t.notify.focusDoneTitle : t.notify.breakDoneTitle
    const body =
      last.next === 'focus'
        ? t.notify.nextFocus(last.nextAutoStarted)
        : t.notify.nextBreak(last.next, minutes, last.nextAutoStarted)
    void showNotification(title, body)
  }
}
