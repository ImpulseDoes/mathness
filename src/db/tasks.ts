import type { TopicId } from '@/theme/topics'
import { completedTasks } from './schema'
import type { useDatabase } from './useDatabase'

export function recordCompletedTask(db: ReturnType<typeof useDatabase>, accountId: number, topic: TopicId, date: string) {

  return db.insert(completedTasks).values({ accountId, topic, date })

}