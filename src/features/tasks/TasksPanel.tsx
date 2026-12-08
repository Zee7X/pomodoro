import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { CheckIcon, MoreIcon } from '../../components/icons'
import { PrimaryButton, SecondaryButton } from '../../components/ui'
import { cx } from '../../lib/cx'
import { ESTIMATE_MAX, TASK_TITLE_MAX, type Task } from '../../lib/db'
import { pad2, t } from '../../i18n/id'
import { useUi } from '../ui/store'
import { useActiveTaskCleanup, useTasks } from './hooks'
import { addTask, clearDoneTasks, deleteTask, updateTask } from './repo'

export function TasksPanel() {
  const tasks = useTasks()
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  useActiveTaskCleanup(tasks)

  const total = tasks?.reduce((sum, x) => sum + x.completedPomodoros, 0) ?? 0
  const doneCount = tasks?.filter((x) => x.done).length ?? 0
  const isEmpty = tasks !== undefined && tasks !== null && tasks.length === 0

  return (
    <section
      aria-labelledby="tasks-title"
      className="flex min-h-0 flex-col rounded-t-3xl border-t border-hairline bg-subtle px-4 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl sm:border sm:bg-surface sm:p-6 lg:h-full lg:px-7 lg:py-7 short:py-5"
    >
      <header className="mb-4 flex shrink-0 items-baseline justify-between gap-4 short:mb-3">
        <h2 id="tasks-title" className="sr-only text-base font-semibold sm:not-sr-only">
          {t.tasks.title}
        </h2>
        <p className="flex w-full justify-between text-sm font-semibold text-secondary sm:w-auto">
          <span className="sm:hidden">{t.tasks.totalLabel}</span>
          <span className="text-primary sm:hidden">{pad2(total)}</span>
          <span className="hidden sm:inline">{t.tasks.total(total)}</span>
        </p>
      </header>

      {tasks === undefined && <LoadingState />}
      {tasks === null && <DbErrorState />}

      {isEmpty && !adding && <EmptyState onAdd={() => setAdding(true)} />}

      {tasks && tasks.length > 0 && (
        <ul
          className="scroll-thin -m-1 flex flex-col gap-3 p-1 lg:min-h-0 lg:shrink lg:overflow-y-auto short:gap-2"
          aria-label={t.tasks.title}
        >
          {tasks.map((task) =>
            editingId === task.id ? (
              <li key={task.id}>
                <TaskForm
                  initial={task}
                  onCancel={() => setEditingId(null)}
                  onSubmit={async (title, estimate) => {
                    await updateTask(task.id, { title, estimate })
                    setEditingId(null)
                  }}
                />
              </li>
            ) : (
              <TaskRow key={task.id} task={task} onEdit={() => setEditingId(task.id)} />
            ),
          )}
        </ul>
      )}

      {tasks && tasks.length > 0 && (
        <div className="mt-4 flex shrink-0 items-center justify-between gap-4 text-xs text-secondary lg:mb-4 short:mt-3">
          <span>{doneCount > 0 ? t.tasks.doneInfo(doneCount) : t.tasks.activateHint}</span>
          {doneCount > 0 && (
            <button
              type="button"
              className="min-h-8 font-semibold text-accent hover:underline"
              onClick={() => {
                if (window.confirm(t.tasks.confirmClearDone(doneCount))) void clearDoneTasks()
              }}
            >
              {t.tasks.clearDone}
            </button>
          )}
        </div>
      )}

      {adding && (
        <div className="mt-3">
          <TaskForm
            onCancel={() => setAdding(false)}
            onSubmit={async (title, estimate) => {
              const created = await addTask(title, estimate)
              if (created) setAdding(false)
            }}
          />
        </div>
      )}

      {tasks !== null && !isEmpty && !adding && (
        <PrimaryButton
          onClick={() => setAdding(true)}
          disabled={tasks === undefined}
          className="mt-6 min-h-12 w-full shrink-0 rounded-xl text-sm lg:mt-auto"
        >
          <span className="sm:hidden">{t.tasks.addMobile}</span>
          <span className="hidden sm:inline">{t.tasks.add}</span>
        </PrimaryButton>
      )}
    </section>
  )
}

function TaskRow({ task, onEdit }: { task: Task; onEdit: () => void }) {
  const activeTaskId = useUi((s) => s.activeTaskId)
  const setActiveTask = useUi((s) => s.setActiveTask)
  const active = activeTaskId === task.id

  const progress =
    task.estimate !== null
      ? `${pad2(task.completedPomodoros)}/${pad2(task.estimate)}`
      : pad2(task.completedPomodoros)

  return (
    <li
      className={cx(
        'flex min-h-[50px] items-center gap-2 rounded-xl border pr-2 pl-3 transition-colors sm:pl-4',
        active
          ? 'border-accent bg-surface outline outline-[0.5px] outline-accent'
          : task.done
            ? 'border-hairline bg-subtle'
            : 'border-hairline bg-surface',
      )}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.done ? t.tasks.markUndone(task.title) : t.tasks.markDone(task.title)}
        onClick={() => {
          void updateTask(task.id, { done: !task.done })
          if (!task.done && active) setActiveTask(null)
        }}
        className="-m-1.5 flex size-8 shrink-0 items-center justify-center rounded-md"
      >
        <span
          className={cx(
            'flex size-5 items-center justify-center rounded border-[1.5px]',
            task.done ? 'border-secondary bg-secondary text-surface' : 'border-hairline bg-surface',
          )}
        >
          {task.done && <CheckIcon />}
        </span>
      </button>

      <button
        type="button"
        disabled={task.done}
        aria-pressed={active}
        aria-label={active ? t.tasks.deactivate(task.title) : t.tasks.activate(task.title)}
        onClick={() => setActiveTask(active ? null : task.id)}
        className={cx(
          'min-h-11 min-w-0 flex-1 truncate py-3 pl-2 text-left text-sm',
          active ? 'font-semibold text-accent' : task.done ? 'text-secondary line-through' : 'text-primary',
          task.done && 'cursor-default',
        )}
      >
        {task.title}
      </button>

      <span
        className={cx('tabular shrink-0 text-sm text-secondary', active && 'font-semibold')}
        title={t.tasks.estimateLabel}
      >
        {progress}
      </span>

      <TaskMenu task={task} onEdit={onEdit} />
    </li>
  )
}

/** Tinggi menu Ubah/Hapus (2 item × 40px + padding). */
const MENU_HEIGHT = 90

function TaskMenu({ task, onEdit }: { task: Task; onEdit: () => void }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const firstItemRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const setActiveTask = useUi((s) => s.setActiveTask)
  const activeTaskId = useUi((s) => s.activeTaskId)

  // Menu memakai posisi fixed supaya tidak terpotong oleh daftar yang
  // bisa di-scroll. Kalau ruang di bawah tombol tidak cukup, menu dibuka ke atas.
  const [pos, setPos] = useState<CSSProperties>({})

  const toggle = () => {
    if (open) {
      setOpen(false)
      return
    }
    const r = buttonRef.current?.getBoundingClientRect()
    if (r) {
      const right = window.innerWidth - r.right
      setPos(
        window.innerHeight - r.bottom < MENU_HEIGHT + 8
          ? { right, bottom: window.innerHeight - r.top + 4 }
          : { right, top: r.bottom + 4 },
      )
    }
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    firstItemRef.current?.focus()
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const dismiss = () => setOpen(false)
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('resize', dismiss)
    document.addEventListener('scroll', dismiss, true)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('resize', dismiss)
      document.removeEventListener('scroll', dismiss, true)
    }
  }, [open])

  const close = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  return (
    <div
      ref={wrapRef}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation()
          close()
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={t.tasks.more(task.title)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggle}
        className="flex size-10 items-center justify-center rounded-lg text-secondary hover:bg-subtle"
      >
        <MoreIcon />
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          style={pos}
          className="fixed z-30 w-36 overflow-hidden rounded-xl border border-hairline bg-surface py-1 shadow-lg"
        >
          <button
            ref={firstItemRef}
            type="button"
            role="menuitem"
            className="block min-h-10 w-full px-4 text-left text-sm hover:bg-subtle focus-visible:bg-subtle"
            onClick={() => {
              setOpen(false)
              onEdit()
            }}
          >
            {t.tasks.edit}
          </button>
          <button
            type="button"
            role="menuitem"
            className="block min-h-10 w-full px-4 text-left text-sm text-focus hover:bg-subtle focus-visible:bg-subtle"
            onClick={() => {
              setOpen(false)
              if (!window.confirm(t.tasks.confirmDelete(task.title))) return
              if (activeTaskId === task.id) setActiveTask(null)
              void deleteTask(task.id)
            }}
          >
            {t.tasks.delete}
          </button>
        </div>
      )}
    </div>
  )
}

function TaskForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Task
  onSubmit: (title: string, estimate: number | null) => Promise<void>
  onCancel: () => void
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [estimate, setEstimate] = useState(String(initial ? (initial.estimate ?? '') : 1))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const titleId = useId()
  const estId = useId()
  const errId = useId()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError(t.tasks.titleRequired)
      return
    }
    const est = estimate.trim() === '' ? null : Number(estimate)
    setBusy(true)
    await onSubmit(title, est)
    setBusy(false)
  }

  return (
    <form
      onSubmit={submit}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onCancel()
        }
      }}
      className="flex flex-col gap-3 rounded-xl border border-hairline bg-surface p-4"
    >
      <div className="flex flex-col gap-1">
        <label htmlFor={titleId} className="text-xs text-secondary">
          {t.tasks.titleLabel}
        </label>
        <input
          id={titleId}
          autoFocus
          value={title}
          maxLength={TASK_TITLE_MAX}
          placeholder={t.tasks.titlePlaceholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          onChange={(e) => {
            setTitle(e.target.value)
            if (error) setError('')
          }}
          className="min-h-11 rounded-xl border border-hairline bg-subtle px-3 text-sm outline-none focus-visible:border-accent"
        />
        {error && (
          <p id={errId} className="text-xs text-focus">
            {error}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={estId} className="text-xs text-secondary">
            {t.tasks.estimateLabel}
          </label>
          <input
            id={estId}
            type="number"
            inputMode="numeric"
            min={1}
            max={ESTIMATE_MAX}
            value={estimate}
            onChange={(e) => setEstimate(e.target.value)}
            className="tabular min-h-11 w-24 rounded-xl border border-hairline bg-subtle px-3 text-sm outline-none focus-visible:border-accent"
          />
        </div>
        <div className="flex gap-2">
          <SecondaryButton onClick={onCancel} className="min-h-11 text-sm">
            {t.tasks.cancel}
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={busy} className="min-h-11 rounded-xl px-5 text-sm">
            {t.tasks.save}
          </PrimaryButton>
        </div>
      </div>
    </form>
  )
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-hairline bg-surface px-6 py-10 text-center">
      <h3 className="text-base font-semibold">{t.tasks.emptyTitle}</h3>
      <p className="max-w-80 text-sm text-secondary">{t.tasks.emptyBody}</p>
      <PrimaryButton onClick={onAdd} className="mt-2 min-h-11 rounded-xl px-5 text-sm">
        {t.tasks.addFirst}
      </PrimaryButton>
    </div>
  )
}

function LoadingState() {
  return (
    <div role="status" className="flex items-center gap-4 rounded-2xl border border-hairline bg-surface p-5">
      <span
        aria-hidden="true"
        className="size-7 shrink-0 animate-spin rounded-full border-[3px] border-hairline border-t-accent"
      />
      <div>
        <p className="text-sm font-semibold">{t.tasks.loadingTitle}</p>
        <p className="text-xs text-secondary">{t.tasks.loadingBody}</p>
      </div>
    </div>
  )
}

function DbErrorState() {
  return (
    <div className="rounded-2xl border border-warningtext/40 bg-warningbg p-5 text-warningtext">
      <p className="text-sm font-semibold">{t.storageError.dbTitle}</p>
      <p className="mt-1 text-xs">{t.storageError.dbBody}</p>
    </div>
  )
}
