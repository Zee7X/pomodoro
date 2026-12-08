export const STORAGE_KEYS = {
  settings: 'fokus:settings',
  timer: 'fokus:timer',
  ui: 'fokus:ui',
} as const

export interface LoadResult<T> {
  value: T | null
  /** true kalau ada data tapi rusak atau tidak valid (NFR-8). */
  corrupted: boolean
}

/**
 * Membaca JSON dari localStorage tanpa pernah melempar error.
 * Data yang rusak dihapus supaya aplikasi kembali ke default.
 */
export function loadJSON<T>(key: string, parse: (raw: unknown) => T | null): LoadResult<T> {
  let text: string | null
  try {
    text = localStorage.getItem(key)
  } catch {
    // localStorage bisa diblokir (mis. pengaturan privasi browser).
    return { value: null, corrupted: false }
  }
  if (text === null) return { value: null, corrupted: false }

  try {
    const value = parse(JSON.parse(text))
    if (value !== null) return { value, corrupted: false }
  } catch {
    // jatuh ke penanganan data rusak di bawah
  }
  try {
    localStorage.removeItem(key)
  } catch {
    // abaikan
  }
  return { value: null, corrupted: true }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Kuota penuh atau storage diblokir. Aplikasi tetap jalan di memori.
  }
}
