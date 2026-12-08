import { useUi } from '../features/ui/store'

/** Menampilkan peringatan sekali saat IndexedDB gagal dipakai. */
export function reportDbError(err: unknown): void {
  console.error('[fokus] IndexedDB error', err)
  useUi.getState().showNotice('dbError')
}
