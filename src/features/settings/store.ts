import { create } from 'zustand'
import { loadJSON, saveJSON, STORAGE_KEYS } from '../../lib/storage'
import { DEFAULT_SETTINGS, parseSettings, type Settings } from './settings'

const loaded = loadJSON(STORAGE_KEYS.settings, parseSettings)

/** true kalau pengaturan di localStorage rusak saat aplikasi dibuka (NFR-8). */
export const settingsWereCorrupted = loaded.corrupted

interface SettingsStore {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  replace: (settings: Settings) => void
  resetDefaults: () => void
}

export const useSettings = create<SettingsStore>()((set) => ({
  settings: loaded.value ?? DEFAULT_SETTINGS,
  update: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
  replace: (settings) => set({ settings }),
  // Tema tidak ikut di-reset: itu preferensi tampilan, bukan perilaku timer.
  resetDefaults: () => set((s) => ({ settings: { ...DEFAULT_SETTINGS, theme: s.settings.theme } })),
}))

useSettings.subscribe((s, prev) => {
  if (s.settings !== prev.settings) saveJSON(STORAGE_KEYS.settings, s.settings)
})
