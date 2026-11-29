import { and, eq } from 'drizzle-orm'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { challengeAnswers } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useStrings } from '@/i18n/useStrings'
import { createDailyChallenge } from '@/lib/challenge/daily'
import { useSessionStore } from '@/stores/sessionStore'

export function useChallenge(date: string) {

  const t = useStrings()
  const db = useDatabase()
  const accountId = useSessionStore((state) => state.activeAccountId) ?? -1

  const { data, error, updatedAt } = useLiveQuery(

    db.select().from(challengeAnswers).where(and(eq(challengeAnswers.accountId, accountId), eq(challengeAnswers.date, date))),
    [accountId, date],

  )

  if (error) throw error

  const answers = new Map(data.filter((row) => row.accountId === accountId && row.date === date).map((row) => [row.slot, row]))

  return { problems: createDailyChallenge(date, t.problems), answers, isLoading: !updatedAt }

}