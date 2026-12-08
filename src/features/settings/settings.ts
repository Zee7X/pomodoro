export type SoundId = 'bell' | 'chime' | 'digital'
export type ThemePreference = 'light' | 'dark' | 'system'

export interface Settings {
  focusMin: number
  shortBreakMin: number
  longBreakMin: number
  longBreakInterval: number
  autoStartBreaks: boolean
  autoStartFocus: boolean
  sound: SoundId
  /** 0–1. Nilai 0 berarti bunyi mati. */
  volume: number
  notifications: boolean
  theme: ThemePreference
}

export type NumericSettingKey = 'focusMin' | 'shortBreakMin' | 'longBreakMin' | 'longBreakInterval'

/** Rentang yang diizinkan (FR-S1 sampai FR-S4). */
export const LIMITS: Record<NumericSettingKey, { min: number; max: number }> = {
  focusMin: { min: 1, max: 120 },
  shortBreakMin: { min: 1, max: 60 },
  longBreakMin: { min: 1, max: 60 },
  longBreakInterval: { min: 1, max: 10 },
}

export const DEFAULT_SETTINGS: Settings = {
  focusMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  sound: 'bell',
  volume: 0.7,
  notifications: true,
  theme: 'system',
}

export const SOUND_IDS: readonly SoundId[] = ['bell', 'chime', 'digital']
export const THEMES: readonly ThemePreference[] = ['light', 'dark', 'system']

export function isValidNumber(key: NumericSettingKey, value: unknown): value is number {
  const { min, max } = LIMITS[key]
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

/**
 * Memvalidasi objek pengaturan dari penyimpanan atau file impor.
 * Field yang hilang diisi default (supaya pengaturan lama tetap terbaca
 * setelah ada field baru). Field yang ada tapi tidak valid membuat seluruh
 * objek ditolak.
 */
export function parseSettings(raw: unknown): Settings | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  const out: Settings = { ...DEFAULT_SETTINGS }

  for (const key of Object.keys(LIMITS) as NumericSettingKey[]) {
    if (r[key] === undefined) continue
    if (!isValidNumber(key, r[key])) return null
    out[key] = r[key]
  }
  for (const key of ['autoStartBreaks', 'autoStartFocus', 'notifications'] as const) {
    if (r[key] === undefined) continue
    if (typeof r[key] !== 'boolean') return null
    out[key] = r[key]
  }
  if (r.sound !== undefined) {
    if (!SOUND_IDS.includes(r.sound as SoundId)) return null
    out.sound = r.sound as SoundId
  }
  if (r.volume !== undefined) {
    if (typeof r.volume !== 'number' || !(r.volume >= 0 && r.volume <= 1)) return null
    out.volume = r.volume
  }
  if (r.theme !== undefined) {
    if (!THEMES.includes(r.theme as ThemePreference)) return null
    out.theme = r.theme as ThemePreference
  }
  return out
}
