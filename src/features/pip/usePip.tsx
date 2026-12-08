import { useCallback, useEffect } from 'react'
import { create } from 'zustand'
import { t } from '../../i18n/id'

/**
 * Timer mini memakai Document Picture-in-Picture (FR-X2). API ini baru ada
 * di Chrome/Edge desktop, jadi tombolnya disembunyikan di browser lain.
 */

interface DocumentPictureInPicture {
  requestWindow(options?: { width?: number; height?: number }): Promise<Window>
  window: Window | null
}

function getApi(): DocumentPictureInPicture | undefined {
  return (window as unknown as { documentPictureInPicture?: DocumentPictureInPicture })
    .documentPictureInPicture
}

export const pipSupported = typeof window !== 'undefined' && getApi() !== undefined

const usePipStore = create<{ win: Window | null }>()(() => ({ win: null }))

/** Menyalin CSS aplikasi ke jendela PiP supaya tampilannya sama. */
function copyStyles(target: Document) {
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const css = Array.from(sheet.cssRules)
        .map((r) => r.cssText)
        .join('\n')
      const style = target.createElement('style')
      style.textContent = css
      target.head.append(style)
    } catch {
      if (sheet.href) {
        const link = target.createElement('link')
        link.rel = 'stylesheet'
        link.href = sheet.href
        target.head.append(link)
      }
    }
  }
}

export function usePip() {
  const win = usePipStore((s) => s.win)

  const open = useCallback(async () => {
    const api = getApi()
    if (!api) return
    if (api.window) {
      api.window.focus()
      return
    }
    try {
      const w = await api.requestWindow({ width: 320, height: 220 })
      copyStyles(w.document)
      w.document.title = t.pip.title
      w.document.body.className = 'm-0 bg-surface font-sans text-primary antialiased'
      w.addEventListener('pagehide', () => usePipStore.setState({ win: null }))
      usePipStore.setState({ win: w })
    } catch (err) {
      console.error('[fokus] gagal membuka timer mini', err)
    }
  }, [])

  const close = useCallback(() => {
    usePipStore.getState().win?.close()
    usePipStore.setState({ win: null })
  }, [])

  return { win, open, close, supported: pipSupported }
}

/** Menyamakan atribut tema dan fase di jendela PiP dengan jendela utama. */
export function usePipAttributeSync(win: Window | null) {
  useEffect(() => {
    if (!win) return
    const sync = () => {
      const src = document.documentElement
      const dst = win.document.documentElement
      for (const attr of ['data-theme', 'data-phase', 'lang']) {
        const v = src.getAttribute(attr)
        if (v !== null) dst.setAttribute(attr, v)
      }
    }
    sync()
    const obs = new MutationObserver(sync)
    obs.observe(document.documentElement, { attributes: true })
    return () => obs.disconnect()
  }, [win])
}
