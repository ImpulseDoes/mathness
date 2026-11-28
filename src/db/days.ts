import { sql } from 'drizzle-orm'
import { days } from './schema'
import type { useDatabase } from './useDatabase'

type Database = Pick<ReturnType<typeof useDatabase>, 'insert'>

export function recordLogin(db: Database, accountId: number, date: string) {

  return db.insert(days).values({ accountId, date }).onConflictDoNothing()

}

export function saveDayProgress(db: Database, accountId: number, date: string, percent: number) {

  const progress = Math.round(Math.max(0, Math.min(100, percent)))

  return db
    .insert(days)
    .values({ accountId, date, progress })
    .onConflictDoUpdate({ target: [days.accountId, days.date], set: { progress: sql`max(${days.progress}, excluded.progress)` } })

}