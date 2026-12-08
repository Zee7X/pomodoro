import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../lib/db'
import { DEFAULT_SETTINGS } from '../settings/settings'
import { useSettings } from '../settings/store'
import { addTask, recordFocusSession } from '../tasks/repo'
import { buildBackup, parseBackup, restoreBackup } from './backup'

beforeEach(async () => {
  await db.tasks.clear()
  await db.sessions.clear()
  useSettings.getState().replace(DEFAULT_SETTINGS)
})

describe('ekspor dan impor JSON (FR-H6)', () => {
  it('hasil ekspor bisa diimpor kembali tanpa kehilangan data', async () => {
    const task = await addTask('  Tulis   bab 2 ', 3)
    expect(task?.title).toBe('Tulis bab 2')
    await recordFocusSession(1000, 1000 + 25 * 60_000, 25 * 60_000, task!.id)
    useSettings.getState().update({ focusMin: 40 })

    const backup = JSON.parse(JSON.stringify(await buildBackup()))
    const parsed = parseBackup(backup)
    expect(parsed).not.toBeNull()

    await db.tasks.clear()
    await db.sessions.clear()
    useSettings.getState().replace(DEFAULT_SETTINGS)

    await restoreBackup(parsed!)
    const tasks = await db.tasks.toArray()
    expect(tasks).toHaveLength(1)
    expect(tasks[0].completedPomodoros).toBe(1)
    expect(await db.sessions.count()).toBe(1)
    expect(useSettings.getState().settings.focusMin).toBe(40)
  })

  it('menolak file yang bukan cadangan Fokus atau isinya rusak', () => {
    const valid = {
      app: 'fokus',
      version: 1,
      settings: DEFAULT_SETTINGS,
      tasks: [],
      sessions: [],
      activeTaskId: null,
    }
    expect(parseBackup(valid)).not.toBeNull()
    expect(parseBackup({ ...valid, app: 'other' })).toBeNull()
    expect(parseBackup({ ...valid, version: 2 })).toBeNull()
    expect(parseBackup({ ...valid, settings: { focusMin: 0 } })).toBeNull()
    expect(parseBackup({ ...valid, tasks: [{ id: 'a' }] })).toBeNull()
    expect(parseBackup({ ...valid, sessions: [{ id: 's', startedAt: 'x' }] })).toBeNull()
  })

  it('tugas aktif yang tidak ada di file diabaikan', () => {
    const parsed = parseBackup({
      app: 'fokus',
      version: 1,
      settings: DEFAULT_SETTINGS,
      tasks: [],
      sessions: [],
      activeTaskId: 'missing',
    })
    expect(parsed?.activeTaskId).toBeNull()
  })
})

describe('recordFocusSession (FR-K2)', () => {
  it('menambah hitungan Pomodoro tugas aktif', async () => {
    const task = await addTask('A', null)
    await recordFocusSession(0, 1, 1, task!.id)
    await recordFocusSession(0, 2, 1, task!.id)
    expect((await db.tasks.get(task!.id))?.completedPomodoros).toBe(2)
  })

  it('tugas yang sudah dihapus dicatat sebagai tanpa tugas', async () => {
    await recordFocusSession(0, 1, 1, 'deleted')
    const [s] = await db.sessions.toArray()
    expect(s.taskId).toBeNull()
  })
})
