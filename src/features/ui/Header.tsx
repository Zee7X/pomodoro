import {
  HelpIcon,
  InstallIcon,
  LogoIcon,
  MiniTimerIcon,
  SettingsIcon,
  StatsIcon,
  ThemeIcon,
} from '../../components/icons'
import { IconButton } from '../../components/ui'
import { useInstallPrompt, useRegisterSWState } from '../../lib/pwa'
import { t } from '../../i18n/id'
import { usePip } from '../pip/usePip'
import { useSettings } from '../settings/store'
import { useUi } from './store'
import { useResolvedTheme } from './theme'

function useThemeToggle() {
  const resolved = useResolvedTheme()
  const update = useSettings((s) => s.update)
  return () => update({ theme: resolved === 'dark' ? 'light' : 'dark' })
}

function Brand() {
  return (
    <span className="flex items-center gap-3">
      <LogoIcon />
      <span className="text-base font-semibold">{t.appName}</span>
    </span>
  )
}

/** Pil "Pasang Aplikasi" atau "Versi baru tersedia" di samping logo. */
function StatusPill() {
  const { needRefresh, update } = useRegisterSWState()
  const { canInstall, install } = useInstallPrompt()

  if (needRefresh) {
    return (
      <div
        role="status"
        className="flex min-h-11 items-center gap-4 rounded-full border border-accent bg-surface px-4 text-sm"
      >
        <span className="hidden md:inline">{t.header.updateAvailable}</span>
        <button type="button" onClick={update} className="font-semibold text-accent hover:underline">
          {t.header.reload}
        </button>
      </div>
    )
  }
  if (!canInstall) return null
  return (
    <button
      type="button"
      onClick={() => void install()}
      className="flex min-h-11 items-center gap-2 rounded-full border border-hairline bg-surface pr-5 pl-3 text-sm font-semibold hover:bg-subtle"
    >
      <InstallIcon />
      <span className="lg:hidden">{t.header.installShort}</span>
      <span className="hidden lg:inline">{t.header.install}</span>
    </button>
  )
}

export function Header() {
  const openModal = useUi((s) => s.openModal)
  const toggleTheme = useThemeToggle()
  const pip = usePip()

  return (
    <header className="px-4 pt-4 sm:px-0 sm:pt-6">
      {/* Tablet & desktop */}
      <div className="hidden items-center justify-between gap-4 sm:flex">
        <div className="flex items-center gap-5">
          <Brand />
          <StatusPill />
        </div>
        <nav className="flex gap-2" aria-label="Aksi">
          {pip.supported && (
            <IconButton
              label={pip.win ? t.header.miniTimerClose : t.header.miniTimer}
              aria-pressed={pip.win !== null}
              onClick={() => (pip.win ? pip.close() : void pip.open())}
            >
              <MiniTimerIcon />
            </IconButton>
          )}
          <IconButton label={t.header.stats} onClick={() => openModal('stats')}>
            <StatsIcon />
          </IconButton>
          <IconButton label={t.header.theme} onClick={toggleTheme}>
            <ThemeIcon />
          </IconButton>
          <IconButton label={t.header.shortcuts} onClick={() => openModal('shortcuts')}>
            <HelpIcon />
          </IconButton>
          <IconButton label={t.header.settings} onClick={() => openModal('settings')}>
            <SettingsIcon />
          </IconButton>
        </nav>
      </div>

      {/* Ponsel */}
      <div className="flex flex-col gap-3 sm:hidden">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center">
          <IconButton label={t.header.settings} onClick={() => openModal('settings')}>
            <SettingsIcon />
          </IconButton>
          <Brand />
          <div className="flex justify-end gap-2">
            <IconButton label={t.header.stats} onClick={() => openModal('stats')}>
              <StatsIcon />
            </IconButton>
            <IconButton label={t.header.theme} onClick={toggleTheme}>
              <ThemeIcon />
            </IconButton>
          </div>
        </div>
        <div className="flex justify-center empty:hidden">
          <StatusPill />
        </div>
      </div>
    </header>
  )
}
