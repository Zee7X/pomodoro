import { create } from 'zustand'
import { loadJSON, saveJSON, STORAGE_KEYS } from '../../lib/storage'

export type ModalId = 'settings' | 'stats' | 'shortcuts'

interface PersistedUi {
  activeTaskId: string | null
  /** Pesan "notifikasi ditolak" cukup ditampilkan sekali (FR-N6). */
  notifDeniedNoticeSeen: boolean
}

function parseUi(raw: unknown): PersistedUi | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  const activeTaskId = r.activeTaskId ?? null
  const seen = r.notifDeniedNoticeSeen ?? false
  if (activeTaskId !== null && typeof activeTaskId !== 'string') return null
  if (typeof seen !== 'boolean') return null
  return { activeTaskId, notifDeniedNoticeSeen: seen }
}

const loaded = loadJSON(STORAGE_KEYS.ui, parseUi)
export const uiWasCorrupted = loaded.corrupted

export type NoticeId = 'storageCorrupted' | 'notifDenied' | 'dbError'

interface UiStore extends PersistedUi {
  modal: ModalId | null
  notices: NoticeId[]
  /** Pesan singkat untuk pembaca layar (aria-live). */
  announcement: string
  setActiveTask: (id: string | null) => void
  openModal: (id: ModalId) => void
  closeModal: () => void
  showNotice: (id: NoticeId) => void
  dismissNotice: (id: NoticeId) => void
  markNotifDeniedSeen: () => void
  announce: (text: string) => void
}

export const useUi = create<UiStore>()((set) => ({
  activeTaskId: loaded.value?.activeTaskId ?? null,
  notifDeniedNoticeSeen: loaded.value?.notifDeniedNoticeSeen ?? false,
  modal: null,
  notices: [],
  announcement: '',
  setActiveTask: (activeTaskId) => set({ activeTaskId }),
  openModal: (modal) => set({ modal }),
  closeModal: () => set({ modal: null }),
  showNotice: (id) => set((s) => (s.notices.includes(id) ? s : { notices: [...s.notices, id] })),
  dismissNotice: (id) => set((s) => ({ notices: s.notices.filter((n) => n !== id) })),
  markNotifDeniedSeen: () => set({ notifDeniedNoticeSeen: true }),
  announce: (announcement) => set({ announcement }),
}))

useUi.subscribe((s, prev) => {
  if (s.activeTaskId !== prev.activeTaskId || s.notifDeniedNoticeSeen !== prev.notifDeniedNoticeSeen) {
    saveJSON(STORAGE_KEYS.ui, {
      activeTaskId: s.activeTaskId,
      notifDeniedNoticeSeen: s.notifDeniedNoticeSeen,
    })
  }
})
