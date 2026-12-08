import { Modal } from '../../components/ui'
import { t } from '../../i18n/id'
import { useUi } from './store'

const ROWS = [
  { label: t.shortcuts.toggle, key: t.shortcuts.space },
  { label: t.shortcuts.reset, key: 'R' },
  { label: t.shortcuts.skip, key: 'S' },
  { label: t.shortcuts.settings, key: ',' },
  { label: t.shortcuts.help, key: '?' },
]

export function ShortcutsModal() {
  const open = useUi((s) => s.modal === 'shortcuts')
  const closeModal = useUi((s) => s.closeModal)
  return (
    <Modal
      open={open}
      onClose={closeModal}
      title={t.shortcuts.title}
      closeLabel={t.shortcuts.close}
      className="max-w-[420px]"
    >
      <dl className="flex flex-col gap-3">
        {ROWS.map((r) => (
          <div key={r.key} className="flex min-h-11 items-center justify-between gap-4">
            <dt>{r.label}</dt>
            <dd>
              <kbd className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg border border-hairline bg-subtle px-2.5 font-sans text-sm">
                {r.key}
              </kbd>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-xs text-secondary">{t.shortcuts.note}</p>
    </Modal>
  )
}
