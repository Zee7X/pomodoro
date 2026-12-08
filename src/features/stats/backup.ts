import { db, isSessionRecord, isTask, type SessionRecord, type Task } from '../../lib/db'
import { parseSettings, type Settings } from '../settings/settings'
import { useSettings } from '../settings/store'
import { useUi } from '../ui/store'

/** Format file cadangan (FR-H6). */
export interface BackupFile {
  app: 'fokus'
  version: 1
  exportedAt: string
  settings: Settings
  tasks: Task[]
  sessions: SessionRecord[]
  activeTaskId: string | null
}

export async function buildBackup(): Promise<BackupFile> {
  const [tasks, sessions] = await Promise.all([db.tasks.toArray(), db.sessions.toArray()])
  return {
    app: 'fokus',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: useSettings.getState().settings,
    tasks,
    sessions,
    activeTaskId: useUi.getState().activeTaskId,
  }
}

export async function downloadBackup(): Promise<void> {
  const data = await buildBackup()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `fokus-cadangan-${data.exportedAt.slice(0, 10)}.json`
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Validasi isi file impor. Mengembalikan null kalau ada yang tidak sesuai. */
export function parseBackup(raw: unknown): BackupFile | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  if (r.app !== 'fokus' || r.version !== 1) return null
  const settings = parseSettings(r.settings)
  if (!settings) return null
  if (!Array.isArray(r.tasks) || !r.tasks.every(isTask)) return null
  if (!Array.isArray(r.sessions) || !r.sessions.every(isSessionRecord)) return null
  const taskIds = new Set(r.tasks.map((t) => t.id))
  if (taskIds.size !== r.tasks.length) return null
  const activeTaskId =
    typeof r.activeTaskId === 'string' && taskIds.has(r.activeTaskId) ? r.activeTaskId : null
  return {
    app: 'fokus',
    version: 1,
    exportedAt: typeof r.exportedAt === 'string' ? r.exportedAt : '',
    settings,
    tasks: r.tasks,
    sessions: r.sessions,
    activeTaskId,
  }
}

/** Mengganti semua data dengan isi cadangan. */
export async function restoreBackup(data: BackupFile): Promise<void> {
  await db.transaction('rw', db.tasks, db.sessions, async () => {
    await db.tasks.clear()
    await db.sessions.clear()
    await db.tasks.bulkPut(data.tasks)
    await db.sessions.bulkPut(data.sessions)
  })
  useSettings.getState().replace(data.settings)
  useUi.getState().setActiveTask(data.activeTaskId)
}
