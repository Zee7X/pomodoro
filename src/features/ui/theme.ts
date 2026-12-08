import { useEffect, useSyncExternalStore } from 'react'
import { useSettings } from '../settings/store'

const query = () => window.matchMedia?.('(prefers-color-scheme: dark)')

function subscribe(cb: () => void) {
  const mq = query()
  mq?.addEventListener('change', cb)
  return () => mq?.removeEventListener('change', cb)
}

const systemPrefersDark = () => query()?.matches ?? false

export function useResolvedTheme(): 'light' | 'dark' {
  const pref = useSettings((s) => s.settings.theme)
  const systemDark = useSyncExternalStore(subscribe, systemPrefersDark, () => false)
  if (pref === 'system') return systemDark ? 'dark' : 'light'
  return pref
}

/** Memasang data-theme di <html> dan warna bilah judul PWA. */
export function useApplyTheme(): void {
  const theme = useResolvedTheme()
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'Dark' : 'Light')
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', theme === 'dark' ? '#141413' : '#F5F5F4')
  }, [theme])
}
