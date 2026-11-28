import { and, count, eq } from 'drizzle-orm'
import { CHALLENGE_SIZE } from '@/lib/challenge/daily'
import type { TopicId } from '@/theme/topics'
import { saveDayProgress } from './days'
import { challengeAnswers, type ChallengeAnswer } from './schema'
import { recordCompletedTask } from './tasks'
import type { useDatabase } from './useDatabase'

export function saveChallengeAnswer(db: ReturnType<typeof useDatabase>, newAnswer: ChallengeAnswer & { topic: TopicId }) {

  const { accountId, date, topic } = newAnswer

  db.transaction((tx) => {

    const inserted = tx.insert(challengeAnswers).values(newAnswer).onConflictDoNothing().returning().all()

    if (inserted.length === 0) return

    const answered = tx
      .select({ total: count() })
      .from(challengeAnswers)
      .where(and(eq(challengeAnswers.accountId, accountId), eq(challengeAnswers.date, date)))
      .get()

    recordCompletedTask(tx, accountId, topic, date).run()
    saveDayProgress(tx, accountId, date, ((answered?.total ?? 0) / CHALLENGE_SIZE) * 100).run()
  })
}