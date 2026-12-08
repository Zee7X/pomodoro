import { useEffect, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import type { ThemePreference } from '../settings/settings'
import { useSettings } from '../settings/store'

const query = () => window.matchMedia?.('(prefers-color-scheme: dark)')

function subscribe(cb: () => void) {
  const mq = query()
  mq?.addEventListener('change', cb)
  return () => mq?.removeEventListener('change', cb)
}

const systemPrefersDark = () => query()?.matches ?? false

function resolve(pref: ThemePreference, systemDark: boolean): 'light' | 'dark' {
  if (pref === 'system') return systemDark ? 'dark' : 'light'
  return pref
}

export function useResolvedTheme(): 'light' | 'dark' {
  const pref = useSettings((s) => s.settings.theme)
  const systemDark = useSyncExternalStore(subscribe, systemPrefersDark, () => false)
  return resolve(pref, systemDark)
}

function applyThemeAttributes(theme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'Dark' : 'Light')
  const meta = document.querySelector('meta[name="theme-color"]')
  meta?.setAttribute('content', theme === 'dark' ? '#141413' : '#F5F5F4')
}

const reducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

let fadeTimer: ReturnType<typeof setTimeout> | undefined

/** Transisi warna untuk browser tanpa View Transitions (dan saat tema sistem berubah). */
function fadeColors() {
  if (reducedMotion()) return
  const html = document.documentElement
  html.classList.add('theme-fade')
  clearTimeout(fadeTimer)
  fadeTimer = setTimeout(() => html.classList.remove('theme-fade'), 350)
}

/**
 * Mengganti tema dengan transisi halus. Dengan View Transitions API, browser
 * memotret tampilan lama lalu crossfade ke tampilan baru, termasuk ilustrasi
 * yang berganti gambar. Tanpa API itu, warna ditransisikan lewat CSS.
 */
export function setTheme(theme: ThemePreference): void {
  const { settings, update } = useSettings.getState()
  if (settings.theme === theme) return

  const next = resolve(theme, systemPrefersDark())
  const commit = () => {
    flushSync(() => update({ theme }))
    applyThemeAttributes(next)
  }

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => unknown
  }
  const visualChange = next !== resolve(settings.theme, systemPrefersDark())
  if (!visualChange || reducedMotion()) {
    commit()
  } else if (doc.startViewTransition) {
    doc.startViewTransition(commit)
  } else {
    fadeColors()
    commit()
  }
}

/** Memasang data-theme di <html> dan warna bilah judul PWA. */
export function useApplyTheme(): void {
  const theme = useResolvedTheme()
  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme')
    const target = theme === 'dark' ? 'Dark' : 'Light'
    // Sudah dipasang oleh setTheme() atau skrip di index.html.
    if (current === target) {
      applyThemeAttributes(theme)
      return
    }
    // Perubahan dari luar (tema sistem berubah, impor cadangan).
    fadeColors()
    applyThemeAttributes(theme)
  }, [theme])
}
