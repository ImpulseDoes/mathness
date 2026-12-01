import { and, eq } from 'drizzle-orm'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { useEffect } from 'react'
import { challengeAnswers } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useStrings } from '@/i18n/useStrings'
import { createDailyChallenge, toBankProblem } from '@/lib/challenge/daily'
import type { Problem } from '@/lib/challenge/problems'
import { useSessionStore } from '@/stores/sessionStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { dailyKey, useTaskBankStore } from '@/stores/taskBankStore'

function useDailyProblems(accountId: number, date: string, canPick: boolean): Problem[] | null {

  const t = useStrings()
  const language = useSettingsStore((state) => state.language)
  const catalog = useTaskBankStore((state) => state.catalog)
  const status = useTaskBankStore((state) => state.status)
  const key = dailyKey(accountId, date)
  const picks = useTaskBankStore((state) => state.dailyPicks[key])
  const dailyStatus = useTaskBankStore((state) => state.dailyStatus[key])
  const tasks = useTaskBankStore((state) => state.tasks)
  const refresh = useTaskBankStore((state) => state.refresh)
  const loadDaily = useTaskBankStore((state) => state.loadDaily)
  const shouldPick = canPick && !picks

  useEffect(() => {

    if (!shouldPick) return

    if (catalog) loadDaily(accountId, date)
    else refresh()

  }, [shouldPick, catalog, accountId, date, loadDaily, refresh])

  if (picks) {

    const problems = picks.map((path) => toBankProblem(path, tasks[path], catalog, language))

    if (problems.every((problem): problem is Problem => problem !== null)) return problems

  }

  const isPending = shouldPick && status !== 'outdated' && dailyStatus !== 'error' && (catalog ? dailyStatus !== 'ready' : status !== 'error')

  return isPending ? null : createDailyChallenge(date, t.problems)

}

export function useChallenge(date: string) {

  const db = useDatabase()
  const accountId = useSessionStore((state) => state.activeAccountId) ?? -1

  const { data, error, updatedAt } = useLiveQuery(

    db.select().from(challengeAnswers).where(and(eq(challengeAnswers.accountId, accountId), eq(challengeAnswers.date, date))),
    [accountId, date],

  )

  if (error) throw error

  const answers = new Map(data.filter((row) => row.accountId === accountId && row.date === date).map((row) => [row.slot, row]))
  const isAnswersLoading = !updatedAt
  const problems = useDailyProblems(accountId, date, accountId !== -1 && !isAnswersLoading && answers.size === 0)

  return { problems: problems ?? [], answers, isLoading: isAnswersLoading || problems === null }

}