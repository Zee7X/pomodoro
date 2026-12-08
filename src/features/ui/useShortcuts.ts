import { useEffect } from 'react'
import { togglePrimary } from '../timer/hooks'
import { useTimer } from '../timer/store'
import { useUi } from './store'

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  if (el.isContentEditable) return true
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
}

/** Elemen yang sudah punya perilaku Spasi bawaan (klik tombol, centang, dsb.). */
function hasNativeSpace(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  return el.closest('button, a[href], [role="button"], [role="switch"], [role="radio"], [role="checkbox"], [role="menuitem"]') !== null
}

/** Pintasan keyboard global (PRD 5.4). Nonaktif saat mengetik atau ada modal terbuka. */
export function useShortcuts(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      if (isTypingTarget(e.target)) return
      const ui = useUi.getState()
      if (ui.modal !== null) return

      const timer = useTimer.getState()
      switch (e.key) {
        case ' ':
          if (hasNativeSpace(e.target)) return
          e.preventDefault()
          togglePrimary()
          break
        case 'r':
        case 'R':
          timer.reset()
          break
        case 's':
        case 'S':
          timer.skip()
          break
        case ',':
          e.preventDefault()
          ui.openModal('settings')
          break
        case '?':
          e.preventDefault()
          ui.openModal('shortcuts')
          break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
