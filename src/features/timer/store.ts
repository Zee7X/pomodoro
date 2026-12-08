import { create } from 'zustand'
import { loadJSON, saveJSON, STORAGE_KEYS } from '../../lib/storage'
import { useSettings } from '../settings/store'
import { toTimerConfig } from './config'
import { handleCompletions } from './effects'
import * as engine from './engine'
import type { Phase, TimerState } from './engine'

const config = () => toTimerConfig(useSettings.getState().settings)

const loaded = loadJSON(STORAGE_KEYS.timer, engine.parseTimerState)
export const timerWasCorrupted = loaded.corrupted

interface TimerStore {
  timer: TimerState
  start: () => void
  pause: () => void
  toggle: () => void
  reset: () => void
  skip: () => void
  selectPhase: (phase: Phase) => void
  /** Memproses fase yang sudah berakhir. Dipanggil oleh jam (clock) dan saat tab aktif lagi. */
  tick: (now?: number) => void
  replace: (timer: TimerState) => void
}

export const useTimer = create<TimerStore>()((set, get) => ({
  timer: loaded.value ?? engine.createInitialState(config()),
  start: () => set((s) => ({ timer: engine.start(s.timer, Date.now()) })),
  pause: () => set((s) => ({ timer: engine.pause(s.timer, Date.now()) })),
  toggle: () => {
    // Fase bisa saja sudah habis tapi belum di-tick (tab baru aktif lagi).
    get().tick()
    set((s) => ({ timer: engine.toggle(s.timer, Date.now()) }))
  },
  reset: () => set((s) => ({ timer: engine.reset(s.timer, config()) })),
  skip: () => set((s) => ({ timer: engine.skip(s.timer, config(), Date.now()) })),
  selectPhase: (phase) => set((s) => ({ timer: engine.selectPhase(s.timer, phase, config()) })),
  tick: (now = Date.now()) => {
    const { state, completions } = engine.advance(get().timer, config(), now)
    if (completions.length === 0) return
    set({ timer: state })
    handleCompletions(completions)
  },
  replace: (timer) => set({ timer }),
}))

useTimer.subscribe((s, prev) => {
  if (s.timer !== prev.timer) saveJSON(STORAGE_KEYS.timer, s.timer)
})

// Durasi baru langsung berlaku untuk fase yang belum dimulai.
useSettings.subscribe((s, prev) => {
  if (s.settings === prev.settings) return
  const { timer, replace } = useTimer.getState()
  const next = engine.applyConfig(timer, toTimerConfig(s.settings))
  if (next !== timer) replace(next)
})
