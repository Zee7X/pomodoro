import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { cx } from '../lib/cx'
import { CloseIcon } from './icons'

/** Tombol ikon 44×44 dengan sudut 12px (komponen "Tombol Ikon"). */
export function IconButton({
  label,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface text-primary transition-colors hover:bg-subtle disabled:opacity-50',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/** Tombol utama berbentuk pil dengan warna fase. */
export function PrimaryButton({ className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center rounded-full bg-accent-fill font-semibold text-onaccent transition-[filter] hover:brightness-110 disabled:opacity-50',
        className,
      )}
      {...rest}
    />
  )
}

export function SecondaryButton({ className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex min-h-11 items-center justify-center rounded-xl border border-hairline bg-surface px-5 font-semibold text-primary transition-colors hover:bg-subtle',
        className,
      )}
      {...rest}
    />
  )
}

/**
 * Modal berbasis <dialog> native: fokus terkunci di dalam dialog dan Esc
 * menutup dialog tanpa kode tambahan.
 */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  closeLabel,
  className,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  closeLabel: string
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal?.()
    if (!open && d.open) d.close?.()
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // Klik di backdrop (di luar kotak konten) menutup dialog.
        if (e.target === e.currentTarget) onClose()
      }}
      className={cx(
        // Dialog sendiri tidak di-scroll (scrollbar-nya menabrak sudut membulat).
        // Kalau layar terlalu pendek, hanya isi di bawah judul yang di-scroll.
        'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col overflow-hidden rounded-3xl border border-hairline bg-surface p-0 text-primary shadow-xl open:flex',
        className,
      )}
    >
      <div className="flex shrink-0 items-start justify-between gap-4 px-6 pt-6 pb-5 sm:px-8 sm:pt-7 low:pt-5 low:pb-4">
        <div>
          <h2 id={titleId} className="text-2xl font-semibold sm:text-[28px] low:text-2xl">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-secondary">{subtitle}</p>}
        </div>
        <IconButton label={closeLabel} onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </div>
      <div className="scroll-thin min-h-0 overflow-y-auto px-6 pb-6 sm:px-8 sm:pb-7 low:pb-5">{children}</div>
    </dialog>
  )
}

/** Sakelar on/off (role="switch"). */
export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
}) {
  const id = useId()
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 low:min-h-12">
      <div>
        <label htmlFor={id} className="text-base">
          {label}
        </label>
        {description && <p className="mt-0.5 text-xs text-secondary">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors',
          checked ? 'bg-accent-fill' : 'bg-hairline',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </button>
    </div>
  )
}

/** Pilihan tersegmentasi (radiogroup), mis. jenis bunyi dan tema. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: ReadonlyArray<{ value: T; label: string }>
  onChange: (v: T) => void
  label: string
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const index = options.findIndex((o) => o.value === value)

  const move = (delta: number) => {
    const next = (index + delta + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex shrink-0 rounded-xl border border-hairline bg-subtle p-1"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault()
          move(1)
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault()
          move(-1)
        }
      }}
    >
      {options.map((o, i) => {
        const selected = o.value === value
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cx(
              'min-h-9 rounded-lg px-3 text-sm transition-colors',
              selected ? 'bg-surface font-semibold text-primary shadow-sm' : 'text-secondary hover:text-primary',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
