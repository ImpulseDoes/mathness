import { and, count, eq, gte } from 'drizzle-orm'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { completedTasks } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { getActivityStart, type TaskCount } from '@/lib/activity'
import { useSessionStore } from '@/stores/sessionStore'

export function useTaskCounts(today: string): TaskCount[] {

  const db = useDatabase()
  const accountId = useSessionStore((state) => state.activeAccountId) ?? -1
  const start = getActivityStart(today)

  const { data, error } = useLiveQuery(

    db
      .select({ accountId: completedTasks.accountId, date: completedTasks.date, topic: completedTasks.topic, count: count() })
      .from(completedTasks)
      .where(and(eq(completedTasks.accountId, accountId), gte(completedTasks.date, start)))
      .groupBy(completedTasks.date, completedTasks.topic),

    [accountId, start],

  )

  if (error) throw error

  return data.filter((row) => row.accountId === accountId)

}