import type { Settings } from '../settings/settings'
import type { TimerConfig } from './engine'

export function toTimerConfig(s: Settings): TimerConfig {
  return {
    focusMin: s.focusMin,
    shortBreakMin: s.shortBreakMin,
    longBreakMin: s.longBreakMin,
    longBreakInterval: s.longBreakInterval,
    autoStartBreaks: s.autoStartBreaks,
    autoStartFocus: s.autoStartFocus,
  }
}
