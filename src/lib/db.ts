import { Dexie, type EntityTable } from 'dexie'

export interface Task {
  id: string
  title: string
  /** Estimasi jumlah Pomodoro. Null kalau tidak diisi. */
  estimate: number | null
  completedPomodoros: number
  done: boolean
  order: number
  createdAt: number
}

export interface SessionRecord {
  id: string
  startedAt: number
  endedAt: number
  durationMs: number
  taskId: string | null
}

export const db = new Dexie('fokus') as Dexie & {
  tasks: EntityTable<Task, 'id'>
  sessions: EntityTable<SessionRecord, 'id'>
}

db.version(1).stores({
  tasks: 'id, order, done',
  sessions: 'id, endedAt, taskId',
})

export function newId(): string {
  return crypto.randomUUID()
}

export const TASK_TITLE_MAX = 120
export const ESTIMATE_MAX = 99

export function isTask(v: unknown): v is Task {
  if (typeof v !== 'object' || v === null) return false
  const r = v as Record<string, unknown>
  const isCount = (n: unknown) => typeof n === 'number' && Number.isInteger(n) && n >= 0
  return (
    typeof r.id === 'string' &&
    r.id.length > 0 &&
    typeof r.title === 'string' &&
    r.title.length <= TASK_TITLE_MAX &&
    (r.estimate === null || (isCount(r.estimate) && (r.estimate as number) <= ESTIMATE_MAX)) &&
    isCount(r.completedPomodoros) &&
    typeof r.done === 'boolean' &&
    typeof r.order === 'number' &&
    Number.isFinite(r.order) &&
    typeof r.createdAt === 'number' &&
    Number.isFinite(r.createdAt)
  )
}

export function isSessionRecord(v: unknown): v is SessionRecord {
  if (typeof v !== 'object' || v === null) return false
  const r = v as Record<string, unknown>
  const isTime = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0
  return (
    typeof r.id === 'string' &&
    r.id.length > 0 &&
    isTime(r.startedAt) &&
    isTime(r.endedAt) &&
    isTime(r.durationMs) &&
    (r.taskId === null || typeof r.taskId === 'string')
  )
}
