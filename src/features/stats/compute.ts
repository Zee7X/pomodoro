import type { SessionRecord, Task } from '../../lib/db'

/** Kunci hari lokal "YYYY-MM-DD" untuk pengelompokan per hari. */
export function dayKey(ts: number): string {
  const d = new Date(ts)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function addDays(ts: number, days: number): number {
  const d = new Date(ts)
  d.setDate(d.getDate() + days)
  return d.getTime()
}

const toMinutes = (ms: number) => Math.round(ms / 60_000)

export interface DayBar {
  key: string
  weekday: number
  minutes: number
  isToday: boolean
}

export interface TaskTotal {
  taskId: string | null
  title: string | null
  sessions: number
  minutes: number
}

export interface Stats {
  todaySessions: number
  todayMinutes: number
  streak: number
  last7: DayBar[]
  perTaskToday: TaskTotal[]
}

export function computeStats(sessions: SessionRecord[], tasks: Task[], now: number): Stats {
  const byDay = new Map<string, { count: number; ms: number }>()
  for (const s of sessions) {
    const k = dayKey(s.endedAt)
    const cur = byDay.get(k) ?? { count: 0, ms: 0 }
    cur.count += 1
    cur.ms += s.durationMs
    byDay.set(k, cur)
  }

  const todayKey = dayKey(now)
  const today = byDay.get(todayKey)

  // Streak: hari berturut-turut dengan minimal satu sesi. Kalau hari ini
  // belum ada sesi, streak dihitung sampai kemarin (belum putus).
  let streak = 0
  let cursor = today ? now : addDays(now, -1)
  while (byDay.has(dayKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }

  const last7: DayBar[] = []
  for (let i = 6; i >= 0; i--) {
    const ts = addDays(now, -i)
    const k = dayKey(ts)
    last7.push({
      key: k,
      weekday: new Date(ts).getDay(),
      minutes: toMinutes(byDay.get(k)?.ms ?? 0),
      isToday: i === 0,
    })
  }

  const titles = new Map(tasks.map((t) => [t.id, t.title]))
  const perTask = new Map<string, { taskId: string | null; count: number; ms: number }>()
  for (const s of sessions) {
    if (dayKey(s.endedAt) !== todayKey) continue
    const k = s.taskId ?? ''
    const cur = perTask.get(k) ?? { taskId: s.taskId, count: 0, ms: 0 }
    cur.count += 1
    cur.ms += s.durationMs
    perTask.set(k, cur)
  }
  const perTaskToday = [...perTask.values()]
    .map((v) => ({
      taskId: v.taskId,
      title: v.taskId ? (titles.get(v.taskId) ?? null) : null,
      sessions: v.count,
      minutes: toMinutes(v.ms),
    }))
    .sort((a, b) => b.minutes - a.minutes)

  return {
    todaySessions: today?.count ?? 0,
    todayMinutes: toMinutes(today?.ms ?? 0),
    streak,
    last7,
    perTaskToday,
  }
}
