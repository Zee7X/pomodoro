import { useEffect } from 'react'
import { usePwaRegistration } from './lib/pwa'
import { MiniTimerPortal } from './features/pip/MiniTimer'
import { SettingsModal } from './features/settings/SettingsModal'
import { settingsWereCorrupted } from './features/settings/store'
import { StatsModal } from './features/stats/StatsModal'
import { TasksPanel } from './features/tasks/TasksPanel'
import { useTimerDriver, useTimerSideOutputs } from './features/timer/hooks'
import { timerWasCorrupted } from './features/timer/store'
import { TimerPanel } from './features/timer/TimerPanel'
import { Header } from './features/ui/Header'
import { Notices } from './features/ui/Notices'
import { ShortcutsModal } from './features/ui/ShortcutsModal'
import { uiWasCorrupted, useUi } from './features/ui/store'
import { useApplyTheme } from './features/ui/theme'
import { useShortcuts } from './features/ui/useShortcuts'

function LiveRegion() {
  const text = useUi((s) => s.announcement)
  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      {text}
    </div>
  )
}

export default function App() {
  usePwaRegistration()
  useApplyTheme()
  useTimerDriver()
  useTimerSideOutputs()
  useShortcuts()

  useEffect(() => {
    if (settingsWereCorrupted || timerWasCorrupted || uiWasCorrupted) {
      useUi.getState().showNotice('storageCorrupted')
    }
  }, [])

  return (
    <div className="mx-auto flex min-h-dvh max-w-[1224px] flex-col sm:px-8 lg:h-dvh">
      <Header />
      <main className="flex flex-1 flex-col gap-0 pt-4 sm:gap-5 sm:pt-6 sm:pb-8 lg:grid lg:min-h-0 lg:grid-cols-[696fr_432fr] lg:grid-rows-[minmax(0,1fr)] lg:gap-8 lg:pt-10 lg:pb-8 short:pt-5 short:pb-5 tiny:pt-4 tiny:pb-4">
        <TimerPanel />
        <TasksPanel />
      </main>
      <SettingsModal />
      <StatsModal />
      <ShortcutsModal />
      <Notices />
      <LiveRegion />
      <MiniTimerPortal />
    </div>
  )
}
