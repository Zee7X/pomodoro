import { create } from 'zustand'

/** Waktu "sekarang" untuk tampilan. Hanya diperbarui saat timer berjalan. */
export const useNow = create<{ now: number }>()(() => ({ now: Date.now() }))

type Listener = (now: number) => void

/**
 * Jam yang memanggil `listener` ~4x per detik selama timer berjalan.
 * Memakai Web Worker kalau tersedia, dengan cadangan setInterval biasa.
 */
export function createClock(listener: Listener) {
  const emit = () => {
    const now = Date.now()
    useNow.setState({ now })
    listener(now)
  }

  let worker: Worker | null = null
  try {
    worker = new Worker(new URL('./clock.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = emit
  } catch {
    worker = null
  }

  let fallback: ReturnType<typeof setInterval> | undefined

  return {
    run(endTime: number) {
      if (worker) worker.postMessage({ type: 'run', endTime })
      else {
        clearInterval(fallback)
        fallback = setInterval(emit, 250)
      }
      emit()
    },
    stop() {
      worker?.postMessage({ type: 'stop' })
      clearInterval(fallback)
      useNow.setState({ now: Date.now() })
    },
    /** Paksa satu detak, mis. saat tab kembali terlihat. */
    poke: emit,
    dispose() {
      worker?.terminate()
      clearInterval(fallback)
    },
  }
}
