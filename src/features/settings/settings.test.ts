import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, parseSettings } from './settings'

describe('parseSettings', () => {
  it('mengisi field yang hilang dengan default', () => {
    expect(parseSettings({ focusMin: 50 })).toEqual({ ...DEFAULT_SETTINGS, focusMin: 50 })
  })

  it('menerima batas rentang', () => {
    expect(parseSettings({ focusMin: 1, shortBreakMin: 60, longBreakInterval: 10 })).not.toBeNull()
  })

  it.each([
    { focusMin: 0 },
    { focusMin: 121 },
    { focusMin: 2.5 },
    { shortBreakMin: '5' },
    { longBreakInterval: 11 },
    { volume: 1.5 },
    { sound: 'gong' },
    { theme: 'blue' },
    { autoStartBreaks: 'yes' },
  ])('menolak nilai tidak valid %o', (raw) => {
    expect(parseSettings(raw)).toBeNull()
  })

  it('menolak bukan objek', () => {
    expect(parseSettings(null)).toBeNull()
    expect(parseSettings([])).toBeNull()
    expect(parseSettings('x')).toBeNull()
  })
})
