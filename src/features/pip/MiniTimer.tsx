import { createPortal } from 'react-dom'
import { useEffect } from 'react'
import { IconButton, PrimaryButton } from '../../components/ui'
import { SkipIcon } from '../../components/icons'
import { t } from '../../i18n/id'
import { useSettings } from '../settings/store'
import { useActiveTask } from '../tasks/hooks'
import { cycleSessionNumber, formatMs } from '../timer/engine'
import { togglePrimary, useRemainingMs } from '../timer/hooks'
import { useTimer } from '../timer/store'
import { primaryLabel } from '../timer/labels'
import { usePip, usePipAttributeSync } from './usePip'

/** Konten jendela timer mini (desain "Mini Timer - Document PiP"). */
export function MiniTimerPortal() {
  const { win } = usePip()
  usePipAttributeSync(win)
  if (!win) return null
  return createPortal(<MiniTimer win={win} />, win.document.body)
}

function MiniTimer({ win }: { win: Window }) {
  const timer = useTimer((s) => s.timer)
  const skip = useTimer((s) => s.skip)
  const interval = useSettings((s) => s.settings.longBreakInterval)
  const settings = useSettings((s) => s.settings)
  const remaining = useRemainingMs()
  const task = useActiveTask()

  // Pintasan Spasi juga berlaku di jendela mini.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const onButton = (e.target as Element | null)?.closest?.('button')
      if (e.key === ' ' && !onButton) {
        e.preventDefault()
        togglePrimary()
      }
    }
    win.addEventListener('keydown', onKey)
    return () => win.removeEventListener('keydown', onKey)
  }, [win])

  return (
    <main className="flex h-screen flex-col justify-between bg-surface p-5">
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="shrink-0 font-semibold text-accent">
          {t.pip.header(timer.phase, cycleSessionNumber(timer, settings), interval)}
        </span>
        <span className="truncate text-secondary">{task?.title ?? ''}</span>
      </div>
      <p className="tabular text-center text-[64px] leading-none font-semibold tracking-tight text-accent">
        {formatMs(remaining)}
      </p>
      <div className="flex items-center justify-center gap-3">
        <PrimaryButton onClick={togglePrimary} className="h-12 min-w-[111px] px-9 text-base tracking-wide">
          {primaryLabel(timer.status)}
        </PrimaryButton>
        <IconButton label={t.timer.skip} onClick={skip}>
          <SkipIcon />
        </IconButton>
      </div>
    </main>
  )
}
