export type DayProgress = Map<string, number>

export function toDateKey(date: Date) {

  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${date.getFullYear()}-${month}-${day}`

}

export function shiftDateKey(dateKey: string, dayCount: number) {

  const [year, month, day] = dateKey.split('-').map(Number)

  return toDateKey(new Date(year, month - 1, day + dayCount))

}

export function getStreaks(days: DayProgress, today: string) {

  let current = 0
  let cursor = days.has(today) ? today : shiftDateKey(today, -1)

  while (days.has(cursor)) {

    current++
    cursor = shiftDateKey(cursor, -1)

  }

  let best = 0
  let run = 0
  let previous: string | null = null

  for (const dateKey of [...days.keys()].sort()) {

    run = previous && shiftDateKey(previous, 1) === dateKey ? run + 1 : 1
    best = Math.max(best, run)
    previous = dateKey

  }

  return { current, best }

}

export function getSampleDays(today: string): DayProgress {

  const days: DayProgress = new Map()

  for (let daysAgo = 0; daysAgo < 70; daysAgo++) {

    if (daysAgo % 17 === 12) continue

    days.set(shiftDateKey(today, -daysAgo), daysAgo % 5 === 1 ? 100 : (daysAgo * 37 + 35) % 101)

  }

  return days

}