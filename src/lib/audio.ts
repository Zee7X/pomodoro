import type { SoundId } from '../features/settings/settings'

/**
 * Bunyi dibuat dengan Web Audio API, jadi tidak perlu file audio dan tetap
 * jalan offline. Browser memblokir audio sebelum ada interaksi pengguna, jadi
 * `unlockAudio()` dipanggil saat pengguna menekan Mulai (FR-N5).
 */

let ctx: AudioContext | null = null

function getContext(): AudioContext | null {
  if (ctx) return ctx
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    ctx = new Ctor()
  } catch {
    return null
  }
  return ctx
}

export function unlockAudio(): void {
  const c = getContext()
  if (c && c.state === 'suspended') void c.resume().catch(() => {})
}

interface Tone {
  freq: number
  /** Detik sejak bunyi dimulai. */
  at: number
  duration: number
  type: OscillatorType
  gain: number
}

const SOUNDS: Record<SoundId, Tone[]> = {
  // Bel: nada dasar + harmonik, meluruh pelan.
  bell: [
    { freq: 880, at: 0, duration: 1.6, type: 'sine', gain: 0.6 },
    { freq: 1760, at: 0, duration: 0.9, type: 'sine', gain: 0.2 },
    { freq: 880, at: 0.9, duration: 1.6, type: 'sine', gain: 0.5 },
    { freq: 1760, at: 0.9, duration: 0.9, type: 'sine', gain: 0.15 },
  ],
  // Lonceng: tiga nada naik (C6, E6, G6).
  chime: [
    { freq: 1046.5, at: 0, duration: 1.2, type: 'triangle', gain: 0.5 },
    { freq: 1318.5, at: 0.25, duration: 1.2, type: 'triangle', gain: 0.5 },
    { freq: 1568, at: 0.5, duration: 1.6, type: 'triangle', gain: 0.5 },
  ],
  // Digital: bip-bip-bip seperti jam weker.
  digital: [0, 0.2, 0.4, 0.9, 1.1, 1.3].map((at) => ({
    freq: 2000,
    at,
    duration: 0.12,
    type: 'square' as const,
    gain: 0.15,
  })),
}

export function playSound(id: SoundId, volume: number): void {
  if (volume <= 0) return
  const c = getContext()
  if (!c) return
  if (c.state === 'suspended') void c.resume().catch(() => {})

  const master = c.createGain()
  master.gain.value = Math.min(1, volume)
  master.connect(c.destination)

  const t0 = c.currentTime + 0.02
  for (const tone of SOUNDS[id]) {
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = tone.type
    osc.frequency.value = tone.freq
    const start = t0 + tone.at
    const end = start + tone.duration
    g.gain.setValueAtTime(0.0001, start)
    g.gain.exponentialRampToValueAtTime(tone.gain, start + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, end)
    osc.connect(g).connect(master)
    osc.start(start)
    osc.stop(end + 0.05)
  }
}
