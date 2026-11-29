import { eq } from 'drizzle-orm'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useSessionStore } from '@/stores/sessionStore'

export function useActiveAccount() {

  const db = useDatabase()
  const activeAccountId = useSessionStore((state) => state.activeAccountId)
  const { data, error, updatedAt } = useLiveQuery(

    db.select().from(accounts).where(eq(accounts.id, activeAccountId ?? -1)),
    [activeAccountId],

  )

  if (error) throw error

  return { account: data[0] ?? null, isLoading: !updatedAt }

}