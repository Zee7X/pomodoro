import { useRegisterSWState } from '../../lib/pwa'
import { IconButton, PrimaryButton } from '../../components/ui'
import { cx } from '../../lib/cx'
import { ResetIcon, SkipIcon } from '../../components/icons'
import { t } from '../../i18n/id'
import { useSettings } from '../settings/store'
import { useActiveTask } from '../tasks/hooks'
import { cycleSessionNumber, formatMs, PHASES, type Phase } from './engine'
import { togglePrimary, useRemainingMs } from './hooks'
import { primaryLabel } from './labels'
import { PhaseIllustration } from './PhaseIllustration'
import { useTimer } from './store'

export function PhaseTabs() {
  const timer = useTimer((s) => s.timer)
  const selectPhase = useTimer((s) => s.selectPhase)

  const choose = (phase: Phase) => {
    if (phase === timer.phase) return
    if (timer.status === 'running' && !window.confirm(t.timer.confirmSwitch)) return
    selectPhase(phase)
  }

  return (
    <div role="group" aria-label={t.timer.phasePicker} className="flex justify-center gap-2">
      {PHASES.map((p) => {
        const active = p === timer.phase
        return (
          <button
            key={p}
            type="button"
            aria-pressed={active}
            onClick={() => choose(p)}
            className={cx(
              'min-h-11 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors sm:px-5',
              active
                ? 'bg-accent-fill text-onaccent'
                : 'border border-hairline bg-surface text-primary hover:bg-subtle',
            )}
          >
            <span className="sm:hidden">{t.phaseShort[p]}</span>
            <span className="hidden sm:inline">{t.phase[p]}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Cincin progres: busur menunjukkan sisa waktu, mulai dari atas searah jarum jam. */
function ProgressRing({ fraction }: { fraction: number }) {
  const r = 48
  const c = 2 * Math.PI * r
  return (
    <svg
      viewBox="0 0 100 100"
      className="pointer-events-none absolute inset-0 hidden size-full -rotate-90 sm:block"
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-hairline)" strokeWidth="1.1" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - fraction)}
        className="transition-[stroke-dashoffset] duration-300 ease-linear"
      />
    </svg>
  )
}

export function TimerFace() {
  const timer = useTimer((s) => s.timer)
  const settings = useSettings((s) => s.settings)
  const remaining = useRemainingMs()
  const activeTask = useActiveTask()
  const { offlineReady } = useRegisterSWState()

  const fraction = timer.durationMs > 0 ? Math.min(1, remaining / timer.durationMs) : 0
  const n = cycleSessionNumber(timer, settings)
  const total = settings.longBreakInterval

  let cycleText =
    timer.phase === 'focus'
      ? t.timer.session(n, total)
      : t.timer.afterSession(timer.phase, n, total)
  if (timer.status === 'paused') cycleText += ` · ${t.timer.paused}`
  else if (offlineReady && timer.phase === 'focus') cycleText += ` · ${t.timer.offlineReady}`

  return (
    <div className="relative mx-auto flex shrink-0 flex-col items-center justify-center text-center sm:size-[320px] lg:size-[var(--ring)]">
      <ProgressRing fraction={fraction} />
      <PhaseIllustration phase={timer.phase} className="sm:scale-90 lg:scale-100 short:-my-3 short:scale-[0.8] tiny:hidden" />
      <p className="mt-3 h-5 max-w-64 truncate text-sm font-semibold text-accent sm:mt-1">
        {activeTask?.title ?? ''}
      </p>
      <p
        className="tabular mt-1 text-[64px] leading-[1.1] font-semibold tracking-tight text-accent"
        aria-hidden="true"
      >
        {formatMs(remaining)}
      </p>
      {/* Pembaca layar mendapat sisa waktu per menit, bukan per detik (NFR-3). */}
      <p className="sr-only">
        {t.phase[timer.phase]}: {t.timer.announce(Math.ceil(remaining / 60_000), timer.phase)}
      </p>
      {/* Bar progres untuk layar kecil (pengganti cincin). */}
      <div
        className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-hairline sm:hidden"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300 ease-linear"
          style={{ width: `${fraction * 100}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-secondary sm:mt-1">{cycleText}</p>
    </div>
  )
}

export function TimerControls() {
  const status = useTimer((s) => s.timer.status)
  const reset = useTimer((s) => s.reset)
  const skip = useTimer((s) => s.skip)

  return (
    <div className="flex items-center justify-center gap-5 sm:gap-3">
      <IconButton label={t.timer.reset} onClick={reset}>
        <ResetIcon />
      </IconButton>
      <PrimaryButton
        onClick={togglePrimary}
        className="h-12 min-w-[123px] px-9 text-base tracking-wide"
      >
        {primaryLabel(status)}
      </PrimaryButton>
      <IconButton label={t.timer.skip} onClick={skip}>
        <SkipIcon />
      </IconButton>
    </div>
  )
}

export function TimerPanel() {
  return (
    <section
      aria-label={t.appTitle}
      className="flex flex-col items-center gap-6 px-4 pt-2 pb-6 sm:rounded-3xl sm:border sm:border-hairline sm:bg-surface sm:px-6 sm:py-6 lg:h-full lg:min-h-0 lg:justify-between lg:py-8 short:gap-4 short:py-5"
    >
      <PhaseTabs />
      <TimerFace />
      <TimerControls />
      <p className="hidden text-center text-xs whitespace-pre text-secondary lg:block tiny:hidden">
        {t.timer.shortcutHint}
      </p>
    </section>
  )
}
