/**
 * Mesin timer Pomodoro: fungsi murni tanpa React, DOM, atau Date.now().
 * Waktu selalu diberikan lewat parameter `now` (epoch ms) supaya mudah diuji
 * dan bisa dipakai ulang di versi desktop (Tauri).
 *
 * Prinsip akurasi (FR-T5): saat berjalan, yang disimpan adalah `endTime`.
 * Sisa waktu selalu dihitung ulang dari `endTime - now`, jadi timer tidak
 * meleset walaupun browser memperlambat interval di tab background.
 */

export type Phase = 'focus' | 'shortBreak' | 'longBreak'
export type Status = 'idle' | 'running' | 'paused'

export const PHASES: readonly Phase[] = ['focus', 'shortBreak', 'longBreak']

export interface TimerConfig {
  focusMin: number
  shortBreakMin: number
  longBreakMin: number
  longBreakInterval: number
  autoStartBreaks: boolean
  autoStartFocus: boolean
}

export interface TimerState {
  phase: Phase
  status: Status
  /** Epoch ms saat fase berakhir. Hanya terisi saat `running`. */
  endTime: number | null
  /** Sisa waktu saat `idle` atau `paused`. */
  remainingMs: number
  /** Durasi penuh fase ini, dikunci saat fase dimulai (untuk cincin progres). */
  durationMs: number
  /** Jumlah sesi fokus yang selesai dalam siklus saat ini. */
  completedFocusInCycle: number
  /** Kapan fase ini pertama kali dimulai. Null kalau belum pernah dimulai. */
  phaseStartedAt: number | null
}

export interface Completion {
  phase: Phase
  startedAt: number
  endedAt: number
  durationMs: number
  /** Fase berikutnya dan apakah langsung berjalan. */
  next: Phase
  nextAutoStarted: boolean
  /** true kalau selesai "barusan", bukan saat aplikasi tertutup atau laptop tidur. */
  live: boolean
}

/**
 * Kalau fase ternyata sudah berakhir lebih lama dari ini (aplikasi ditutup,
 * laptop tidur), fase berikutnya tidak dimulai otomatis dan tidak ada
 * notifikasi/bunyi. Pengguna jelas sedang tidak di depan layar.
 */
export const STALE_AFTER_MS = 60_000

const MINUTE = 60_000

export function phaseDurationMs(phase: Phase, config: TimerConfig): number {
  switch (phase) {
    case 'focus':
      return config.focusMin * MINUTE
    case 'shortBreak':
      return config.shortBreakMin * MINUTE
    case 'longBreak':
      return config.longBreakMin * MINUTE
  }
}

export function createInitialState(config: TimerConfig): TimerState {
  const durationMs = phaseDurationMs('focus', config)
  return {
    phase: 'focus',
    status: 'idle',
    endTime: null,
    remainingMs: durationMs,
    durationMs,
    completedFocusInCycle: 0,
    phaseStartedAt: null,
  }
}

export function getRemainingMs(state: TimerState, now: number): number {
  if (state.status === 'running' && state.endTime !== null) {
    return Math.max(0, state.endTime - now)
  }
  return state.remainingMs
}

/** Progres 0–1 dari sisa waktu (1 = penuh, 0 = habis). */
export function getRemainingFraction(state: TimerState, now: number): number {
  if (state.durationMs <= 0) return 0
  return Math.min(1, getRemainingMs(state, now) / state.durationMs)
}

/** Format MM:SS. Dibulatkan ke atas supaya 0:00 hanya tampil saat benar-benar habis. */
export function formatMs(ms: number): string {
  const totalSec = Math.ceil(Math.max(0, ms) / 1000)
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** Nomor sesi fokus yang sedang/akan berjalan dalam siklus, 1-based. */
export function cycleSessionNumber(state: TimerState, config: TimerConfig): number {
  const n = state.phase === 'focus' ? state.completedFocusInCycle + 1 : state.completedFocusInCycle
  return Math.min(Math.max(n, 1), config.longBreakInterval)
}

export function start(state: TimerState, now: number): TimerState {
  if (state.status === 'running') return state
  return {
    ...state,
    status: 'running',
    endTime: now + state.remainingMs,
    phaseStartedAt: state.phaseStartedAt ?? now,
  }
}

export function pause(state: TimerState, now: number): TimerState {
  if (state.status !== 'running') return state
  return {
    ...state,
    status: 'paused',
    remainingMs: getRemainingMs(state, now),
    endTime: null,
  }
}

export function toggle(state: TimerState, now: number): TimerState {
  return state.status === 'running' ? pause(state, now) : start(state, now)
}

/** Ulang fase saat ini dari awal (FR-T3). Durasi mengikuti pengaturan terbaru. */
export function reset(state: TimerState, config: TimerConfig): TimerState {
  const durationMs = phaseDurationMs(state.phase, config)
  return {
    ...state,
    status: 'idle',
    endTime: null,
    remainingMs: durationMs,
    durationMs,
    phaseStartedAt: null,
  }
}

/** Pindah fase lewat tab. Siklus sesi tidak berubah. */
export function selectPhase(state: TimerState, phase: Phase, config: TimerConfig): TimerState {
  return reset({ ...state, phase }, config)
}

function nextPhaseAfter(
  state: TimerState,
  config: TimerConfig,
): { next: Phase; completedFocusInCycle: number } {
  if (state.phase === 'focus') {
    const completed = state.completedFocusInCycle + 1
    return {
      next: completed >= config.longBreakInterval ? 'longBreak' : 'shortBreak',
      completedFocusInCycle: completed,
    }
  }
  if (state.phase === 'longBreak') return { next: 'focus', completedFocusInCycle: 0 }
  return { next: 'focus', completedFocusInCycle: state.completedFocusInCycle }
}

function shouldAutoStart(next: Phase, config: TimerConfig): boolean {
  return next === 'focus' ? config.autoStartFocus : config.autoStartBreaks
}

function enterPhase(
  next: Phase,
  completedFocusInCycle: number,
  config: TimerConfig,
  startAt: number | null,
): TimerState {
  const durationMs = phaseDurationMs(next, config)
  const base: TimerState = {
    phase: next,
    status: 'idle',
    endTime: null,
    remainingMs: durationMs,
    durationMs,
    completedFocusInCycle,
    phaseStartedAt: null,
  }
  if (startAt === null) return base
  return { ...base, status: 'running', endTime: startAt + durationMs, phaseStartedAt: startAt }
}

/**
 * Lewati ke fase berikutnya (FR-T3). Fase yang dilewati tidak dicatat ke
 * riwayat, tetapi posisi siklus tetap maju supaya jadwal istirahat panjang
 * konsisten. Fase berikutnya mengikuti pengaturan mulai otomatis.
 */
export function skip(state: TimerState, config: TimerConfig, now: number): TimerState {
  const { next, completedFocusInCycle } = nextPhaseAfter(state, config)
  const startAt = shouldAutoStart(next, config) ? now : null
  return enterPhase(next, completedFocusInCycle, config, startAt)
}

/**
 * Memproses semua fase yang sudah berakhir sampai `now` (FR-T6, FR-T7).
 * Bisa lebih dari satu kalau mulai otomatis aktif dan tab lama tertidur.
 */
export function advance(
  state: TimerState,
  config: TimerConfig,
  now: number,
): { state: TimerState; completions: Completion[] } {
  const completions: Completion[] = []
  let s = state
  // Batas pengaman supaya tidak pernah loop tanpa akhir.
  for (let i = 0; i < 100; i++) {
    if (s.status !== 'running' || s.endTime === null || s.endTime > now) break
    const endedAt = s.endTime
    const live = now - endedAt <= STALE_AFTER_MS
    const { next, completedFocusInCycle } = nextPhaseAfter(s, config)
    const autoStart = live && shouldAutoStart(next, config)

    completions.push({
      phase: s.phase,
      startedAt: s.phaseStartedAt ?? endedAt - s.durationMs,
      endedAt,
      durationMs: s.durationMs,
      next,
      nextAutoStarted: autoStart,
      live,
    })
    // Fase berikutnya dimulai tepat saat fase sebelumnya berakhir, bukan saat
    // tick ini berjalan, supaya keterlambatan tick tidak menumpuk.
    s = enterPhase(next, completedFocusInCycle, config, autoStart ? endedAt : null)
  }
  return { state: s, completions }
}

/**
 * Menerapkan perubahan durasi dari pengaturan. Fase yang sudah berjalan atau
 * dijeda tidak berubah (berlaku mulai fase berikutnya). Fase yang belum
 * disentuh langsung memakai durasi baru, karena itu yang diharapkan pengguna
 * saat mengubah durasi sebelum menekan Mulai.
 */
export function applyConfig(state: TimerState, config: TimerConfig): TimerState {
  if (state.status !== 'idle') return state
  const durationMs = phaseDurationMs(state.phase, config)
  if (durationMs === state.durationMs) return state
  return { ...state, durationMs, remainingMs: durationMs }
}

/** Validasi status timer dari localStorage (NFR-8). */
export function parseTimerState(raw: unknown): TimerState | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
  if (!PHASES.includes(r.phase as Phase)) return null
  if (!['idle', 'running', 'paused'].includes(r.status as string)) return null
  if (!isNum(r.remainingMs) || r.remainingMs < 0) return null
  if (!isNum(r.durationMs) || r.durationMs <= 0) return null
  if (!isNum(r.completedFocusInCycle) || r.completedFocusInCycle < 0) return null
  if (r.endTime !== null && !isNum(r.endTime)) return null
  if (r.phaseStartedAt !== null && !isNum(r.phaseStartedAt)) return null
  if (r.status === 'running' && r.endTime === null) return null
  return {
    phase: r.phase as Phase,
    status: r.status as Status,
    endTime: r.endTime as number | null,
    remainingMs: Math.min(r.remainingMs, r.durationMs),
    durationMs: r.durationMs,
    completedFocusInCycle: Math.floor(r.completedFocusInCycle),
    phaseStartedAt: r.phaseStartedAt as number | null,
  }
}
