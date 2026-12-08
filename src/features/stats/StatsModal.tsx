import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { Modal, PrimaryButton, SecondaryButton } from '../../components/ui'
import { cx } from '../../lib/cx'
import { db } from '../../lib/db'
import { reportDbError } from '../../lib/dbErrors'
import { t } from '../../i18n/id'
import { useUi } from '../ui/store'
import { downloadBackup, parseBackup, restoreBackup } from './backup'
import { computeStats, type DayBar } from './compute'

const MAX_IMPORT_BYTES = 10 * 1024 * 1024

export function StatsModal() {
  const open = useUi((s) => s.modal === 'stats')
  const closeModal = useUi((s) => s.closeModal)

  return (
    <Modal
      open={open}
      onClose={closeModal}
      title={t.stats.title}
      subtitle={t.stats.subtitle}
      closeLabel={t.stats.close}
      className="max-w-[640px] lg:max-w-[880px]"
    >
      <StatsBody />
    </Modal>
  )
}

function StatsBody() {
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const stats = useLiveQuery(async () => {
    try {
      const [sessions, tasks] = await Promise.all([db.sessions.toArray(), db.tasks.toArray()])
      return computeStats(sessions, tasks, Date.now())
    } catch (err) {
      reportDbError(err)
      return null
    }
  }, [])

  const onImport = async (file: File) => {
    setMessage(null)
    try {
      if (file.size > MAX_IMPORT_BYTES) throw new Error('too large')
      const data = parseBackup(JSON.parse(await file.text()))
      if (!data) throw new Error('invalid')
      if (!window.confirm(t.stats.confirmImport)) return
      await restoreBackup(data)
      setMessage({ kind: 'ok', text: t.stats.importOk(data.tasks.length, data.sessions.length) })
    } catch {
      setMessage({ kind: 'error', text: t.stats.importFailed })
    }
  }

  return (
    <div className="flex flex-col gap-5 low:gap-4">
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard label={t.stats.sessionsToday} value={stats ? t.stats.sessions(stats.todaySessions) : '–'} accent />
        <StatCard label={t.stats.focusToday} value={stats ? t.stats.minutes(stats.todayMinutes) : '–'} />
        <StatCard label={t.stats.streak} value={stats ? t.stats.days(stats.streak) : '–'} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:gap-6">
        <div className="rounded-3xl border border-hairline bg-subtle p-5 low:p-4">
          <h3 className="text-base font-semibold">{t.stats.chartTitle}</h3>
          {stats && <BarChart bars={stats.last7} />}
        </div>

        <div className="flex min-h-0 flex-col">
          <h3 className="mb-3 text-base font-semibold">{t.stats.perTask}</h3>
          {stats && stats.perTaskToday.length === 0 && (
            <p className="rounded-xl bg-subtle px-4 py-4 text-sm text-secondary">{t.stats.emptyToday}</p>
          )}
          <ul className="scroll-thin flex max-h-48 flex-col gap-2 overflow-y-auto low:max-h-36">
            {stats?.perTaskToday.map((row) => (
              <li
                key={row.taskId ?? 'none'}
                className="flex items-center justify-between gap-4 rounded-xl bg-subtle px-4 py-3 text-sm"
              >
                <span className={cx('truncate', !row.title && 'text-secondary italic')}>
                  {row.title ?? (row.taskId ? t.stats.deletedTask : t.stats.noTask)}
                </span>
                <span className="tabular shrink-0 text-secondary">
                  {t.stats.perTaskRow(row.sessions, row.minutes)}
                </span>
              </li>
            ))}
          </ul>

          {message && (
            <p
              role="status"
              className={cx(
                'mt-3 rounded-xl px-4 py-3 text-sm',
                message.kind === 'ok' ? 'bg-subtle text-primary' : 'bg-warningbg text-warningtext',
              )}
            >
              {message.text}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-3 lg:mt-auto lg:pt-4">
            <p className="text-xs text-secondary">{t.stats.footer}</p>
            <div className="flex gap-3">
              <SecondaryButton className="flex-1" onClick={() => fileRef.current?.click()}>
                {t.stats.import}
              </SecondaryButton>
              <PrimaryButton
                className="min-h-11 flex-1 rounded-xl px-5"
                onClick={() => void downloadBackup().catch(reportDbError)}
              >
                {t.stats.export}
              </PrimaryButton>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (file) void onImport(file)
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-hairline bg-subtle px-5 py-4 low:py-3">
      <p className="text-sm text-secondary">{label}</p>
      <p className={cx('mt-1 text-[28px] font-semibold low:text-2xl', accent && 'text-accent')}>{value}</p>
    </div>
  )
}

function BarChart({ bars }: { bars: DayBar[] }) {
  const max = Math.max(1, ...bars.map((b) => b.minutes))
  const label = (b: DayBar) => (b.isToday ? t.stats.today : t.stats.weekdays[b.weekday])
  const summary = t.stats.chartSummary(bars.map((b) => `${label(b)} ${b.minutes}`).join(', '))

  return (
    <figure className="mt-4" aria-label={summary}>
      <div className="flex h-44 items-stretch justify-around gap-2 low:h-32" aria-hidden="true">
        {bars.map((b) => (
          <div key={b.key} className="flex h-full w-full max-w-12 flex-col items-center justify-end">
            <span className={cx('tabular mb-1 text-xs', b.isToday ? 'text-accent' : 'text-secondary')}>
              {b.minutes}
            </span>
            <div
              className={cx('w-7 shrink-0 rounded-t-md', b.isToday ? 'bg-accent-fill' : 'bg-secondary')}
              style={{
                // Tinggi area dikurangi baris angka di atas batang.
                height: b.minutes > 0 ? `max(4px, calc((100% - 1.25rem) * ${b.minutes / max}))` : 0,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-around gap-2" aria-hidden="true">
        {bars.map((b) => (
          <span
            key={b.key}
            className={cx('w-full max-w-12 text-center text-xs whitespace-nowrap', b.isToday ? 'text-accent' : 'text-secondary')}
          >
            {label(b)}
          </span>
        ))}
      </div>
    </figure>
  )
}
