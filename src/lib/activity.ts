import { isTopicId, topicSymbols, type TopicId } from '@/theme/topics'
import { shiftDateKey } from './calendar'

export type TaskCount = {

  date: string
  topic: string
  count: number

}

export type ActivityDay = {

  date: string
  row: number
  count: number
  isFuture: boolean

}

export function getActivityStart(today: string) {

  return `${today.slice(0, 4)}-01-01`

}

export function getActivityWeeks(taskCounts: TaskCount[], today: string) {

  const start = getActivityStart(today)
  const year = start.slice(0, 4)
  const leadingBlanks = (new Date(`${start}T12:00:00`).getDay() + 6) % 7
  const counts = new Map<string, number>()
  const weeks: ActivityDay[][] = []

  for (const { date, count } of taskCounts) counts.set(date, (counts.get(date) ?? 0) + count)

  for (let index = 0, date = start; date.startsWith(year); index++, date = shiftDateKey(start, index)) {

    const slot = leadingBlanks + index
    const week = weeks[Math.floor(slot / 7)] ??= []

    week.push({ date, row: slot % 7, count: counts.get(date) ?? 0, isFuture: date > today })

  }

  return weeks

}

export function getActivityLevel(count: number) {

  if (count === 0) return 0
  if (count < 3) return 1
  if (count < 6) return 2
  if (count < 10) return 3

  return 4

}

export function getTopTopics(taskCounts: TaskCount[], limit: number) {

  const totals = new Map<TopicId, number>()

  for (const { topic, count } of taskCounts) if (isTopicId(topic)) totals.set(topic, (totals.get(topic) ?? 0) + count)

  return [...totals]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)

}

export function getSampleTaskCounts(today: string): TaskCount[] {

  const topics = Object.keys(topicSymbols)
  const start = getActivityStart(today)

  return Array.from({ length: 366 }, (_, index) => {

    const noise = Math.abs(Math.sin(index * 7.13 + 1.7) * 1000) % 1

    return { date: shiftDateKey(start, index), topic: topics[Math.floor(noise * 97) % topics.length], count: Math.floor(noise ** 2 * 14) }

  }).filter((taskCount) => taskCount.count > 0 && taskCount.date <= today)

}