import { db, ESTIMATE_MAX, newId, TASK_TITLE_MAX, type Task } from '../../lib/db'
import { reportDbError } from '../../lib/dbErrors'

export function normalizeTitle(title: string): string {
  return title.trim().replace(/\s+/g, ' ').slice(0, TASK_TITLE_MAX)
}

export function normalizeEstimate(value: number | null): number | null {
  if (value === null || !Number.isFinite(value) || value < 1) return null
  return Math.min(ESTIMATE_MAX, Math.round(value))
}

export async function addTask(title: string, estimate: number | null): Promise<Task | null> {
  const clean = normalizeTitle(title)
  if (!clean) return null
  try {
    const last = await db.tasks.orderBy('order').last()
    const task: Task = {
      id: newId(),
      title: clean,
      estimate: normalizeEstimate(estimate),
      completedPomodoros: 0,
      done: false,
      order: (last?.order ?? 0) + 1,
      createdAt: Date.now(),
    }
    await db.tasks.add(task)
    return task
  } catch (err) {
    reportDbError(err)
    return null
  }
}

export async function updateTask(
  id: string,
  patch: Partial<Pick<Task, 'title' | 'estimate' | 'done'>>,
): Promise<void> {
  const changes: Partial<Task> = { ...patch }
  if (patch.title !== undefined) {
    const clean = normalizeTitle(patch.title)
    if (!clean) return
    changes.title = clean
  }
  if (patch.estimate !== undefined) changes.estimate = normalizeEstimate(patch.estimate)
  try {
    await db.tasks.update(id, changes)
  } catch (err) {
    reportDbError(err)
  }
}

export async function deleteTask(id: string): Promise<void> {
  try {
    await db.tasks.delete(id)
  } catch (err) {
    reportDbError(err)
  }
}

export async function clearDoneTasks(): Promise<void> {
  try {
    await db.tasks.filter((t) => t.done).delete()
  } catch (err) {
    reportDbError(err)
  }
}

/** Menyimpan satu sesi fokus yang selesai dan menambah hitungan tugasnya (FR-K2, FR-H1). */
export async function recordFocusSession(
  startedAt: number,
  endedAt: number,
  durationMs: number,
  taskId: string | null,
): Promise<void> {
  try {
    await db.transaction('rw', db.tasks, db.sessions, async () => {
      const task = taskId ? await db.tasks.get(taskId) : undefined
      await db.sessions.add({
        id: newId(),
        startedAt,
        endedAt,
        durationMs,
        taskId: task ? task.id : null,
      })
      if (task) {
        await db.tasks.update(task.id, { completedPomodoros: task.completedPomodoros + 1 })
      }
    })
  } catch (err) {
    reportDbError(err)
  }
}

/** Tugas belum selesai di atas (urut sesuai `order`), tugas selesai di bawah. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => Number(a.done) - Number(b.done) || a.order - b.order)
}
