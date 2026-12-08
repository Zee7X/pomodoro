import { cx } from '../../lib/cx'
import { t } from '../../i18n/id'
import { useUi, type NoticeId } from './store'

const CONTENT: Record<NoticeId, { title: string; body: string; action: string; warning: boolean }> = {
  storageCorrupted: {
    title: t.storageError.title,
    body: t.storageError.body,
    action: t.storageError.ok,
    warning: true,
  },
  dbError: {
    title: t.storageError.dbTitle,
    body: t.storageError.dbBody,
    action: t.storageError.ok,
    warning: true,
  },
  notifDenied: {
    title: t.notify.deniedTitle,
    body: t.notify.deniedBody,
    action: t.notify.close,
    warning: false,
  },
}

/** Pesan status (NFR-8, FR-N6) di bagian bawah layar. */
export function Notices() {
  const notices = useUi((s) => s.notices)
  const dismiss = useUi((s) => s.dismissNotice)
  if (notices.length === 0) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      {notices.map((id) => {
        const c = CONTENT[id]
        return (
          <div
            key={id}
            role={c.warning ? 'alert' : 'status'}
            className={cx(
              'pointer-events-auto flex w-full max-w-[560px] items-center gap-4 rounded-2xl border p-5 shadow-lg',
              c.warning
                ? 'border-warningtext bg-warningbg text-warningtext'
                : 'border-hairline bg-surface text-primary',
            )}
          >
            <div className="flex-1">
              <p className="font-semibold">{c.title}</p>
              <p className={cx('mt-1 text-sm', c.warning ? 'text-primary' : 'text-secondary')}>{c.body}</p>
            </div>
            <button
              type="button"
              onClick={() => dismiss(id)}
              className={cx(
                'min-h-11 shrink-0 rounded-xl border border-hairline px-5 font-semibold text-primary',
                c.warning ? 'bg-surface' : 'bg-subtle',
              )}
            >
              {c.action}
            </button>
          </div>
        )
      })}
    </div>
  )
}
