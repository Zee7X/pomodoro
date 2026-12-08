import { t } from '../../i18n/id'
import type { Status } from './engine'

export function primaryLabel(status: Status): string {
  if (status === 'running') return t.timer.pause
  if (status === 'paused') return t.timer.resume
  return t.timer.start
}
