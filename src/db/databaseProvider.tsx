import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator'
import { SQLiteProvider } from 'expo-sqlite'
import type { ReactNode } from 'react'
import migrations from '../../drizzle/migrations'
import { useDatabase } from './useDatabase'

export function DatabaseProvider({ children }: { children: ReactNode }) {

  return (

    <SQLiteProvider databaseName="mathness.db" options={{ enableChangeListener: true }}>
      <Migrations>{children}</Migrations>
    </SQLiteProvider>

  )

}

function Migrations({ children }: { children: ReactNode }) {

  const db = useDatabase()
  const { success, error } = useMigrations(db, migrations)

  if (error) throw error

  if (!success) return null

  return children

}