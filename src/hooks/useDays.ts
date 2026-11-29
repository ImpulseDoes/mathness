import { eq } from 'drizzle-orm'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { useEffect } from 'react'
import { recordLogin } from '@/db/days'
import { days } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import type { DayProgress } from '@/lib/calendar'
import { useSessionStore } from '@/stores/sessionStore'
import { useToday } from './useToday'

export function useDays(): DayProgress {

  const db = useDatabase()
  const activeAccountId = useSessionStore((state) => state.activeAccountId)
  const { data, error } = useLiveQuery(

    db.select().from(days).where(eq(days.accountId, activeAccountId ?? -1)),
    [activeAccountId],

  )

  if (error) throw error

  return new Map(data.filter((day) => day.accountId === activeAccountId).map((day) => [day.date, day.progress]))

}

export function useRecordLogin(accountId: number | undefined) {

  const db = useDatabase()
  const today = useToday()

  useEffect(() => {

    if (accountId !== undefined) recordLogin(db, accountId, today).catch(console.error)

  }, [db, accountId, today])

}