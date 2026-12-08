import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { db, type Task } from '../../lib/db'
import { reportDbError } from '../../lib/dbErrors'
import { useUi } from '../ui/store'
import { sortTasks } from './repo'

/**
 * Daftar tugas dari IndexedDB, otomatis diperbarui saat data berubah.
 * undefined = masih memuat, null = IndexedDB tidak bisa dipakai.
 */
export function useTasks(): Task[] | null | undefined {
  return useLiveQuery(async () => {
    try {
      return sortTasks(await db.tasks.toArray())
    } catch (err) {
      reportDbError(err)
      return null
    }
  }, [])
}

export function useActiveTask(): Task | undefined {
  const activeTaskId = useUi((s) => s.activeTaskId)
  return useLiveQuery(
    async () => {
      if (!activeTaskId) return undefined
      try {
        return await db.tasks.get(activeTaskId)
      } catch {
        return undefined
      }
    },
    [activeTaskId],
  )
}

/** Membersihkan tugas aktif yang sudah dihapus atau selesai. */
export function useActiveTaskCleanup(tasks: Task[] | null | undefined): void {
  const activeTaskId = useUi((s) => s.activeTaskId)
  const setActiveTask = useUi((s) => s.setActiveTask)
  useEffect(() => {
    if (!tasks || !activeTaskId) return
    const task = tasks.find((x) => x.id === activeTaskId)
    if (!task || task.done) setActiveTask(null)
  }, [tasks, activeTaskId, setActiveTask])
}
