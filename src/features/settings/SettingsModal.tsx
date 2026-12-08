import { useId, useState } from 'react'
import { Modal, SecondaryButton, Segmented, Toggle } from '../../components/ui'
import { cx } from '../../lib/cx'
import { playSound, unlockAudio } from '../../lib/audio'
import { notificationPermission, requestNotificationPermission } from '../../lib/notifications'
import { t } from '../../i18n/id'
import { useUi } from '../ui/store'
import { setTheme } from '../ui/theme'
import { isValidNumber, LIMITS, SOUND_IDS, THEMES, type NumericSettingKey } from './settings'
import { useSettings } from './store'

export function SettingsModal() {
  const open = useUi((s) => s.modal === 'settings')
  const closeModal = useUi((s) => s.closeModal)
  return (
    <Modal
      open={open}
      onClose={closeModal}
      title={t.settings.title}
      closeLabel={t.settings.close}
      className="max-w-[520px] lg:max-w-[880px]"
    >
      <SettingsBody />
    </Modal>
  )
}

function SettingsBody() {
  const settings = useSettings((s) => s.settings)
  const update = useSettings((s) => s.update)
  const resetDefaults = useSettings((s) => s.resetDefaults)
  const [permission, setPermission] = useState(notificationPermission)
  const volumePct = Math.round(settings.volume * 100)
  const volumeId = useId()

  return (
    <div className="grid lg:grid-cols-2 lg:gap-x-10">
      {/* Kolom kiri: perilaku timer */}
      <div className="flex flex-col">
      <h3 className="mb-4 text-lg font-semibold low:mb-3">{t.settings.durations}</h3>
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <NumberField field="focusMin" label={t.settings.focus} />
        <NumberField field="shortBreakMin" label={t.settings.shortBreak} />
        <NumberField field="longBreakMin" label={t.settings.longBreak} />
      </div>
      <div className="mt-3">
        <NumberField
          field="longBreakInterval"
          label={`${t.settings.interval} ${t.settings.range(LIMITS.longBreakInterval.min, LIMITS.longBreakInterval.max)} ${t.settings.intervalUnit}`}
          inline
        />
      </div>
      <p className="mt-3 text-xs text-secondary low:mt-2">{t.settings.durationNote}</p>

      <hr className="my-4 border-hairline low:my-3" />

      <Toggle
        label={t.settings.autoStartBreaks}
        checked={settings.autoStartBreaks}
        onChange={(v) => update({ autoStartBreaks: v })}
      />
      <Toggle
        label={t.settings.autoStartFocus}
        checked={settings.autoStartFocus}
        onChange={(v) => update({ autoStartFocus: v })}
      />
      </div>

      {/* Kolom kanan: bunyi, notifikasi, tampilan */}
      <div className="flex flex-col max-lg:mt-1 max-lg:border-t max-lg:border-hairline max-lg:pt-3">

      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 low:min-h-12">
        <span>{t.settings.sound}</span>
        <Segmented
          label={t.settings.sound}
          value={settings.sound}
          options={SOUND_IDS.map((id) => ({ value: id, label: t.settings.sounds[id] }))}
          onChange={(sound) => {
            update({ sound })
            unlockAudio()
            playSound(sound, settings.volume || 0.5)
          }}
        />
      </div>

      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 low:min-h-12">
        <label htmlFor={volumeId}>
          {volumePct === 0 ? t.settings.volumeMuted : t.settings.volume(volumePct)}
        </label>
        <input
          id={volumeId}
          type="range"
          min={0}
          max={100}
          step={5}
          value={volumePct}
          onChange={(e) => update({ volume: Number(e.target.value) / 100 })}
          onPointerUp={() => {
            unlockAudio()
            playSound(settings.sound, settings.volume)
          }}
          className="w-44 accent-[var(--accent-fill)] sm:w-48"
        />
      </div>

      <Toggle
        label={t.settings.notifications}
        description={
          permission === 'denied'
            ? t.settings.notificationsBlocked
            : permission === 'unsupported'
              ? t.settings.notificationsUnsupported
              : undefined
        }
        checked={settings.notifications && permission !== 'unsupported'}
        onChange={async (v) => {
          update({ notifications: v })
          if (v) setPermission(await requestNotificationPermission())
        }}
      />

      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 low:min-h-12">
        <span>{t.settings.theme}</span>
        <Segmented
          label={t.settings.theme}
          value={settings.theme}
          options={THEMES.map((id) => ({ value: id, label: t.settings.themes[id] }))}
          onChange={setTheme}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 lg:mt-auto">
        <SecondaryButton onClick={resetDefaults}>{t.settings.resetDefaults}</SecondaryButton>
        <span className="text-xs text-secondary">{t.settings.autosaved}</span>
      </div>
      </div>
    </div>
  )
}

/**
 * Input angka dengan validasi (FR-S1–S4). Nilai disimpan hanya kalau valid.
 * Teks yang sedang diketik disimpan lokal supaya pengguna bisa menghapus
 * isi kolom sebelum mengetik angka baru.
 */
function NumberField({
  field,
  label,
  inline,
}: {
  field: NumericSettingKey
  label: string
  inline?: boolean
}) {
  const value = useSettings((s) => s.settings[field])
  const update = useSettings((s) => s.update)
  const [draft, setDraft] = useState(String(value))
  const [syncedValue, setSyncedValue] = useState(value)
  const id = useId()
  const errId = useId()
  const { min, max } = LIMITS[field]

  // Sinkron kalau nilai berubah dari luar (Kembalikan ke default, impor).
  if (value !== syncedValue) {
    setSyncedValue(value)
    setDraft(String(value))
  }

  const parsed = draft.trim() === '' ? NaN : Number(draft)
  const valid = isValidNumber(field, parsed)

  const input = (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      step={1}
      value={draft}
      aria-invalid={!valid || undefined}
      aria-describedby={!valid ? errId : undefined}
      onChange={(e) => {
        setDraft(e.target.value)
        const n = Number(e.target.value)
        if (e.target.value.trim() !== '' && isValidNumber(field, n)) update({ [field]: n })
      }}
      onBlur={() => {
        if (!valid) setDraft(String(value))
      }}
      className={cx(
        'tabular min-h-12 rounded-xl border bg-subtle px-4 text-base outline-none focus-visible:border-accent low:min-h-11',
        valid ? 'border-hairline' : 'border-focus',
        inline ? 'w-20 text-center' : 'w-full',
      )}
    />
  )

  const error = !valid && (
    <p id={errId} className="mt-1 text-xs text-focus">
      {t.settings.invalid(min, max)}
    </p>
  )

  if (inline) {
    return (
      <div>
        <div className="flex items-center justify-between gap-4">
          <label htmlFor={id}>{label}</label>
          {input}
        </div>
        {error}
      </div>
    )
  }

  return (
    <div className="flex flex-col justify-end">
      <label htmlFor={id} className="mb-2 text-sm text-secondary low:mb-1">
        {label} {t.settings.range(min, max)}
      </label>
      {input}
      {error}
    </div>
  )
}
