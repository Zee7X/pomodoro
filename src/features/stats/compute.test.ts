import { describe, expect, it } from 'vitest'
import type { SessionRecord, Task } from '../../lib/db'
import { computeStats, dayKey } from './compute'

const MIN = 60_000
// Selasa, 8 Desember 2026, 15:00 waktu lokal
const NOW = new Date(2026, 11, 8, 15, 0).getTime()

function at(daysAgo: number, hour = 10): number {
  const d = new Date(NOW)
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, 0, 0, 0)
  return d.getTime()
}

let seq = 0
function session(endedAt: number, taskId: string | null = null, minutes = 25): SessionRecord {
  return { id: `s${seq++}`, startedAt: endedAt - minutes * MIN, endedAt, durationMs: minutes * MIN, taskId }
}

const task = (id: string, title: string): Task => ({
  id,
  title,
  estimate: 4,
  completedPomodoros: 0,
  done: false,
  order: 1,
  createdAt: 0,
})

describe('computeStats', () => {
  it('menghitung sesi dan menit hari ini', () => {
    const s = computeStats([session(at(0)), session(at(0, 11)), session(at(1))], [], NOW)
    expect(s.todaySessions).toBe(2)
    expect(s.todayMinutes).toBe(50)
  })

  it('grafik 7 hari berakhir di hari ini', () => {
    const s = computeStats([session(at(0)), session(at(6)), session(at(7))], [], NOW)
    expect(s.last7).toHaveLength(7)
    expect(s.last7[6]).toMatchObject({ isToday: true, minutes: 25, key: dayKey(NOW), weekday: 2 })
    expect(s.last7[0].minutes).toBe(25)
    expect(s.last7.reduce((a, b) => a + b.minutes, 0)).toBe(50)
  })

  it('streak menghitung hari berturut-turut sampai hari ini', () => {
    const s = computeStats([0, 1, 2, 4].map((d) => session(at(d))), [], NOW)
    expect(s.streak).toBe(3)
  })

  it('streak belum putus kalau hari ini belum ada sesi', () => {
    const s = computeStats([1, 2].map((d) => session(at(d))), [], NOW)
    expect(s.streak).toBe(2)
  })

  it('streak 0 kalau kemarin dan hari ini kosong', () => {
    expect(computeStats([session(at(2))], [], NOW).streak).toBe(0)
  })

  it('waktu per tugas hari ini, termasuk tanpa tugas dan tugas terhapus', () => {
    const tasks = [task('a', 'Susun kerangka')]
    const s = computeStats(
      [session(at(0), 'a'), session(at(0, 11), 'a'), session(at(0, 12)), session(at(0, 13), 'gone'), session(at(1), 'a')],
      tasks,
      NOW,
    )
    expect(s.perTaskToday).toEqual([
      { taskId: 'a', title: 'Susun kerangka', sessions: 2, minutes: 50 },
      { taskId: null, title: null, sessions: 1, minutes: 25 },
      { taskId: 'gone', title: null, sessions: 1, minutes: 25 },
    ])
  })
})
