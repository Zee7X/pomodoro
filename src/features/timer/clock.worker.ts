/**
 * Sumber "detak" timer di Web Worker.
 *
 * Chrome memperlambat setInterval di tab background sampai sekali per menit
 * (intensive throttling). Timer di dedicated worker tidak terkena aturan itu,
 * jadi judul tab, notifikasi, dan bunyi tetap tepat waktu walaupun tab Fokus
 * sedang tidak dilihat.
 *
 * Protokol:
 *   main → worker: { type: 'run', endTime } | { type: 'stop' }
 *   worker → main: { type: 'tick' }
 */

type Msg = { type: 'run'; endTime: number } | { type: 'stop' }

// Proyek aplikasi memakai lib DOM, jadi tipe global worker didefinisikan manual.
const scope = self as unknown as {
  postMessage(message: unknown): void
  onmessage: ((e: MessageEvent<Msg>) => void) | null
}

let interval: ReturnType<typeof setInterval> | undefined
let timeout: ReturnType<typeof setTimeout> | undefined

function clear() {
  clearInterval(interval)
  clearTimeout(timeout)
  interval = undefined
  timeout = undefined
}

const tick = () => scope.postMessage({ type: 'tick' })

scope.onmessage = (e) => {
  clear()
  if (e.data.type !== 'run') return
  interval = setInterval(tick, 250)
  // Detak tambahan tepat saat fase berakhir.
  timeout = setTimeout(tick, Math.max(0, e.data.endTime - Date.now()) + 5)
}
