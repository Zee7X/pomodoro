import { describe, expect, it } from 'vitest'
import {
  advance,
  applyConfig,
  createInitialState,
  cycleSessionNumber,
  formatMs,
  getRemainingMs,
  parseTimerState,
  pause,
  reset,
  selectPhase,
  skip,
  STALE_AFTER_MS,
  start,
  type TimerConfig,
  type TimerState,
} from './engine'

const MIN = 60_000
const T0 = 1_700_000_000_000

const config: TimerConfig = {
  focusMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
}

const auto: TimerConfig = { ...config, autoStartBreaks: true, autoStartFocus: true }

/** Menjalankan satu fase sampai selesai tepat waktu. */
function runPhase(s: TimerState, cfg: TimerConfig, at: number) {
  const started = start(s, at)
  return advance(started, cfg, started.endTime!)
}

describe('status awal', () => {
  it('mulai dari fase fokus 25 menit, idle', () => {
    const s = createInitialState(config)
    expect(s.phase).toBe('focus')
    expect(s.status).toBe('idle')
    expect(getRemainingMs(s, T0)).toBe(25 * MIN)
    expect(cycleSessionNumber(s, config)).toBe(1)
  })
})

describe('start / pause / resume', () => {
  it('sisa waktu dihitung dari endTime (FR-T5)', () => {
    const s = start(createInitialState(config), T0)
    expect(s.endTime).toBe(T0 + 25 * MIN)
    expect(getRemainingMs(s, T0 + 10 * MIN)).toBe(15 * MIN)
  })

  it('tetap akurat walaupun tidak ada tick selama 25 menit (tab background)', () => {
    const s = start(createInitialState(config), T0)
    const { state, completions } = advance(s, config, T0 + 25 * MIN + 500)
    expect(completions).toHaveLength(1)
    expect(completions[0].endedAt).toBe(T0 + 25 * MIN)
    expect(state.phase).toBe('shortBreak')
  })

  it('pause menyimpan sisa waktu, resume melanjutkan dari situ', () => {
    let s = start(createInitialState(config), T0)
    s = pause(s, T0 + 17 * MIN + 30_000)
    expect(s.status).toBe('paused')
    expect(s.endTime).toBeNull()
    expect(s.remainingMs).toBe(7 * MIN + 30_000)

    s = start(s, T0 + 60 * MIN)
    expect(s.endTime).toBe(T0 + 60 * MIN + 7 * MIN + 30_000)
    expect(s.phaseStartedAt).toBe(T0)
  })

  it('start saat sudah berjalan tidak mengubah apa pun', () => {
    const s = start(createInitialState(config), T0)
    expect(start(s, T0 + 5000)).toBe(s)
  })
})

describe('reset dan pilih fase', () => {
  it('reset mengulang fase yang sama dengan durasi penuh', () => {
    let s = start(createInitialState(config), T0)
    s = reset(s, config)
    expect(s.phase).toBe('focus')
    expect(s.status).toBe('idle')
    expect(s.remainingMs).toBe(25 * MIN)
    expect(s.phaseStartedAt).toBeNull()
  })

  it('memilih tab fase tidak mengubah posisi siklus', () => {
    let s = runPhase(createInitialState(config), config, T0).state
    expect(s.completedFocusInCycle).toBe(1)
    s = selectPhase(s, 'longBreak', config)
    expect(s.phase).toBe('longBreak')
    expect(s.remainingMs).toBe(15 * MIN)
    expect(s.completedFocusInCycle).toBe(1)
  })
})

describe('siklus Pomodoro (FR-T2, FR-T7)', () => {
  it('fokus → pendek ×3, lalu panjang setelah sesi ke-4, lalu siklus mulai lagi', () => {
    let s = createInitialState(config)
    let now = T0
    const phases: string[] = []
    for (let i = 0; i < 8; i++) {
      phases.push(s.phase)
      const r = runPhase(s, config, now)
      now = r.completions[0].endedAt
      s = r.state
    }
    expect(phases).toEqual([
      'focus',
      'shortBreak',
      'focus',
      'shortBreak',
      'focus',
      'shortBreak',
      'focus',
      'longBreak',
    ])
    expect(s.phase).toBe('focus')
    expect(s.completedFocusInCycle).toBe(0)
  })

  it('tanpa mulai otomatis, fase berikutnya menunggu klik', () => {
    const { state, completions } = runPhase(createInitialState(config), config, T0)
    expect(state.status).toBe('idle')
    expect(state.remainingMs).toBe(5 * MIN)
    expect(completions[0].nextAutoStarted).toBe(false)
  })

  it('dengan mulai otomatis, istirahat dimulai tepat saat fokus berakhir', () => {
    const s = start(createInitialState(auto), T0)
    const { state } = advance(s, auto, T0 + 25 * MIN + 800)
    expect(state.status).toBe('running')
    expect(state.phase).toBe('shortBreak')
    expect(state.endTime).toBe(T0 + 30 * MIN)
  })

  it('tick yang tertunda tidak menggeser jadwal fase berikutnya', () => {
    const s = start(createInitialState(auto), T0)
    const { state, completions } = advance(s, auto, T0 + 25 * MIN + 30_000)
    expect(completions).toHaveLength(1)
    expect(completions[0].live).toBe(true)
    expect(state.status).toBe('running')
    expect(state.phaseStartedAt).toBe(T0 + 25 * MIN)
    expect(state.endTime).toBe(T0 + 30 * MIN)
  })

  it('kalau fase sudah lama berakhir (aplikasi tertutup), tidak dimulai otomatis dan tidak live', () => {
    const s = start(createInitialState(auto), T0)
    const late = T0 + 25 * MIN + STALE_AFTER_MS + 1
    const { state, completions } = advance(s, auto, late)
    expect(completions).toHaveLength(1)
    expect(completions[0].live).toBe(false)
    expect(state.status).toBe('idle')
    expect(state.phase).toBe('shortBreak')
  })

  it('completion mencatat waktu mulai pertama dan durasi fase', () => {
    let s = start(createInitialState(config), T0)
    s = pause(s, T0 + 5 * MIN)
    s = start(s, T0 + 10 * MIN)
    const { completions } = advance(s, config, T0 + 30 * MIN)
    expect(completions[0]).toMatchObject({
      phase: 'focus',
      startedAt: T0,
      endedAt: T0 + 30 * MIN,
      durationMs: 25 * MIN,
      next: 'shortBreak',
    })
  })

  it('advance tidak berbuat apa-apa sebelum waktunya', () => {
    const s = start(createInitialState(config), T0)
    const r = advance(s, config, T0 + 10 * MIN)
    expect(r.completions).toHaveLength(0)
    expect(r.state).toBe(s)
  })
})

describe('skip', () => {
  it('melewati fokus memajukan siklus tanpa membuat completion', () => {
    const s = skip(start(createInitialState(config), T0), config, T0 + MIN)
    expect(s.phase).toBe('shortBreak')
    expect(s.status).toBe('idle')
    expect(s.completedFocusInCycle).toBe(1)
  })

  it('skip mengikuti pengaturan mulai otomatis', () => {
    const s = skip(createInitialState(auto), auto, T0)
    expect(s.status).toBe('running')
    expect(s.endTime).toBe(T0 + 5 * MIN)
  })
})

describe('perubahan pengaturan', () => {
  it('fase yang belum dimulai langsung memakai durasi baru', () => {
    const s = applyConfig(createInitialState(config), { ...config, focusMin: 50 })
    expect(s.remainingMs).toBe(50 * MIN)
  })

  it('fase yang berjalan atau dijeda tidak berubah (berlaku mulai fase berikutnya)', () => {
    const running = start(createInitialState(config), T0)
    expect(applyConfig(running, { ...config, focusMin: 50 })).toBe(running)
    const paused = pause(running, T0 + MIN)
    expect(applyConfig(paused, { ...config, focusMin: 50 })).toBe(paused)
  })

  it('interval yang diperkecil di tengah siklus langsung memicu istirahat panjang', () => {
    let s = createInitialState(config)
    for (let i = 0; i < 2; i++) {
      s = runPhase(s, config, T0).state // fokus
      s = runPhase(s, config, T0).state // istirahat
    }
    const smaller = { ...config, longBreakInterval: 2 }
    const r = runPhase(s, smaller, T0)
    expect(r.state.phase).toBe('longBreak')
  })
})

describe('format dan penanda sesi', () => {
  it('formatMs membulatkan ke atas ke detik', () => {
    expect(formatMs(25 * MIN)).toBe('25:00')
    expect(formatMs(24 * MIN + 59_001)).toBe('25:00')
    expect(formatMs(61_000)).toBe('01:01')
    expect(formatMs(1)).toBe('00:01')
    expect(formatMs(0)).toBe('00:00')
    expect(formatMs(-5)).toBe('00:00')
  })

  it('penanda sesi saat istirahat menunjuk sesi yang baru selesai', () => {
    const s = runPhase(createInitialState(config), config, T0).state
    expect(s.phase).toBe('shortBreak')
    expect(cycleSessionNumber(s, config)).toBe(1)
  })
})

describe('parseTimerState (NFR-8)', () => {
  it('menerima status yang valid', () => {
    const s = start(createInitialState(config), T0)
    expect(parseTimerState(JSON.parse(JSON.stringify(s)))).toEqual(s)
  })

  it.each([
    null,
    'x',
    {},
    { ...createInitialState(config), phase: 'nap' },
    { ...createInitialState(config), status: 'running', endTime: null },
    { ...createInitialState(config), durationMs: 0 },
    { ...createInitialState(config), remainingMs: -1 },
  ])('menolak data rusak %#', (raw) => {
    expect(parseTimerState(raw)).toBeNull()
  })
})
